/*
=====================================================================
Copyright 2026 Faris Muhammad

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
=====================================================================
*/

class Gate {
    constructor(x, y, name, logicFn, pinLayout) {
        this.x = x;
        this.y = y;
        this.name = name;
        this.width = 60;
        this.height = 40;
        this.radius = 5; // Pin hit radius
        this.isDragging = false;

        this.logicFn = logicFn;

        // Typa stuff ima forget later, better to store an example:
        // pinLayout = { inputs: [{x: 0, y: 10}, {x: 0, y: 30}], outputs: [{x: 60, y: 20}] }
        this.inputs = pinLayout.inputs.map((p, index) => ({
            owner: this,
            isOutput: false,
            index: index,
            relX: p.x,
            relY: p.y,
            x: this.x + p.x,
            y: this.y + p.y,
            value: false
        }));

        // Output Pins with relative offsets
        this.outputs = pinLayout.outputs.map((p, index) => ({
            owner: this,
            isOutput: true,
            index: index,
            relX: p.x,
            relY: p.y,
            x: this.x + p.x,
            y: this.y + p.y,
            value: false
        }));
    }

    // Update absolute pin positions when the gate moves
    updatePinPositions() {
        for (const pin of this.inputs) {
            pin.x = this.x + pin.relX;
            pin.y = this.y + pin.relY;
        }

        for (const pin of this.outputs) {
            pin.x = this.x + pin.relX;
            pin.y = this.y + pin.relY;
        }
    }

    // Evaluate gate logic based on incoming pin values
    evaluate() {
        const inputValues = this.inputs.map(pin => pin.value);
        const result = this.logicFn(...inputValues);

        // If single output, set its value
        if (this.outputs.length > 0) {
            this.outputs[0].value = Boolean(result);
        }
    }

    contains(worldX, worldY) {
        return (
            worldX >= this.x &&
            worldX <= this.x + this.width &&
            worldY >= this.y &&
            worldY <= this.y + this.height
        );
    }

    hitPin(worldX, worldY) {
        const allPins = [...this.inputs, ...this.outputs];

        for (const pin of allPins) {
            const dx = worldX - pin.x;
            const dy = worldY - pin.y;

            if ((dx * dx + dy * dy) <= 36) {
                return pin;
            }
        }

        return null;
    }

    draw(ctx) {
        this.updatePinPositions();

        // Draw Gate Body (Background & Border)
        ctx.fillStyle = '#1e1e24';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // Draw Gate Label / Name inside
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.name, this.x + this.width / 2, this.y + this.height / 2);

        // Draw Input Pins (Blue Dots on the left)
        for (const pin of this.inputs) {
            ctx.beginPath();
            ctx.arc(pin.x, pin.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = pin.value ? '#00ff66' : '#00f0ff';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
        }

        // Draw Output Pins (Blue Dots on the right)
        for (const pin of this.outputs) {
            ctx.beginPath();
            ctx.arc(pin.x, pin.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = pin.value ? '#00ff66' : '#00f0ff';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
        }
    }
}

function createAndGate(x, y) {
    return new Gate(
        x, y, "AND",
        (a, b) => a && b,
        {
            inputs: [
                { x: 0, y: 12 },
                { x: 0, y: 28 }
            ],
            outputs: [
                { x: 60, y: 20 }
            ]
        }
    );
}

function createOrGate(x, y) {
    return new Gate(
        x, y, "OR",
        (a, b) => a || b,
        {
            inputs: [
                { x: 0, y: 12 },
                { x: 0, y: 28 }
            ],
            outputs: [
                { x: 60, y: 20 }
            ]
        }
    );
}

function createNotGate(x, y) {
    return new Gate(
        x, y, "NOT",
        (a) => !a,
        {
            inputs: [
                { x: 0, y: 20 }
            ],
            outputs: [
                { x: 60, y: 20 }
            ]
        }
    );
}

function createXorGate(x, y) {
    return new Gate(
        x, y, "XOR",
        (a, b) => Boolean(a) !== Boolean(b),
        {
            inputs: [
                { x: 0, y: 12 },
                { x: 0, y: 28 }
            ],
            outputs: [
                { x: 60, y: 20 }
            ]
        }
    );
}

function createNandGate(x, y) {
    return new Gate(
        x, y, "NAND",
        (a, b) => !(a && b),
        {
            inputs: [
                { x: 0, y: 12 },
                { x: 0, y: 28 }
            ],
            outputs: [
                { x: 60, y: 20 }
            ]
        }
    );
}

function createNorGate(x, y) {
    return new Gate(
        x, y, "NOR",
        (a, b) => !(a || b),
        {
            inputs: [
                { x: 0, y: 12 },
                { x: 0, y: 28 }
            ],
            outputs: [
                { x: 60, y: 20 }
            ]
        }
    );
}

function spawnGate(name) {
    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;
    const worldCenter = screenToWorld(screenCenterX, screenCenterY);

    let newGate;

    switch (name) {
        case "AND":
            newGate = createAndGate(worldCenter.x, worldCenter.y);
            break;
        case "OR":
            newGate = createOrGate(worldCenter.x, worldCenter.y);
            break;
        case "NOT":
            newGate = createNotGate(worldCenter.x, worldCenter.y);
            break;
        case "XOR":
            newGate = createXorGate(worldCenter.x, worldCenter.y);
            break;
        case "NAND":
            newGate = createNandGate(worldCenter.x, worldCenter.y);
            break;
        case "NOR":
            newGate = createNorGate(worldCenter.x, worldCenter.y);
            break;
        default:
            console.error(`Unknown gate type "${name}".`);
            return;
    }

    window.circuitComponents.push(newGate);
    toggleSpawnMenu(false);
}
