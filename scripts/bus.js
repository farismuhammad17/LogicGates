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

class BusBlock {
    constructor(x, y, type, bitWidth) {
        this.x = x;
        this.y = y;
        this.type = type; // 'INPUT' or 'OUTPUT'
        this.bitWidth = Math.max(1, Math.min(16, bitWidth));

        this.width = 65;
        this.height = Math.max(45, this.bitWidth * 20 + 20);
        this.isDragging = false;
        this.pins = [];

        // Build stacked slot sub-components reusing your state/value architecture
        for (let i = 0; i < this.bitWidth; i++) {
            const pin = {
                owner: this,
                index: i,
                isOutput: (this.type === 'INPUT'),
                state: false,  // For INPUT buses (toggled by clicking)
                value: false,  // For OUTPUT buses (driven by incoming wires)
                x: 0,
                y: 0,
                get getValue() {
                    return this.owner.type === 'INPUT' ? this.state : this.value;
                }
            };
            this.pins.push(pin);
        }

        this.updatePinPositions();
    }

    updatePinPositions() {
        for (let i = 0; i < this.pins.length; i++) {
            const pin = this.pins[i];
            const rowY = this.y + 24 + (i * 20);

            pin.y = rowY;
            // Position pins on the right edge for INPUT blocks, left edge for OUTPUT blocks
            pin.x = this.type === 'INPUT' ? this.x + this.width : this.x;
        }
    }

    contains(worldX, worldY) {
        return worldX >= this.x && worldX <= this.x + this.width &&
               worldY >= this.y && worldY <= this.y + this.height;
    }

    hitPin(worldX, worldY) {
        this.updatePinPositions();

        for (const pin of this.pins) {
            const dx = worldX - pin.x;
            const dy = worldY - pin.y;

            const hitRadius = 6;

            if ((dx * dx + dy * dy) <= (hitRadius * hitRadius)) {
                return pin;
            }
        }

        return null;
    }

    // Allows clicking individual slots on an INPUT bus to toggle bits
    toggle(worldX, worldY) {
        if (this.type !== 'INPUT') return;

        this.updatePinPositions();

        for (const pin of this.pins) {
            if (Math.abs(worldY - pin.y) < 10 && worldX >= this.x && worldX <= this.x + this.width) {
                pin.state = !pin.state;
                break;
            }
        }
    }

    draw(ctx) {
        this.updatePinPositions();

        // Draw main body box
        ctx.fillStyle = '#1e1e24';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // Compute base-10 value dynamically from active pins
        let decimalValue = 0;
        for (let i = 0; i < this.pins.length; i++) {
            const pin = this.pins[i];
            const bitState = (this.type === 'INPUT') ? pin.state : pin.value;

            if (bitState) {
                decimalValue += (1 << i);
            }
        }

        const headerText = `${this.type[0]}:${decimalValue}`;

        // Draw Header Label using headerText
        ctx.fillStyle = '#888888';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(headerText, this.x + this.width / 2, this.y + 4);

        // Draw individual packed bit cells
        for (let i = 0; i < this.pins.length; i++) {
            const pin = this.pins[i];
            const cellHeight = 18;
            const cellY = pin.y - cellHeight / 2;

            // Determine cell color based on type and active state/value
            if (this.type === 'INPUT') {
                ctx.fillStyle = pin.state ? '#00ff66' : '#ffd700';
            } else {
                ctx.fillStyle = pin.value ? '#00ff66' : '#33333d';
            }

            ctx.fillRect(this.x + 6, cellY, this.width - 12, cellHeight);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x + 6, cellY, this.width - 12, cellHeight);

            // Bit Index Label
            let isLit = (this.type === 'INPUT') ? pin.state : pin.value;
            ctx.fillStyle = isLit ? '#000000' : '#cccccc';
            ctx.font = '9px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(i, this.x + this.width / 2, pin.y);

            // Draw the connection pin dot on the edge
            ctx.beginPath();
            ctx.arc(pin.x, pin.y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = '#00f0ff';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
        }
    }
}
