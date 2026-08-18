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

class InputNode {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 14;
        this.state = false;
        this.isDragging = false;

        // Output pin position relative to center
        this.outputPin = {
            owner: this,
            x: this.x + this.radius,
            y: this.y,
            isOutput: true,
            getValue: () => this.state
        };
    }

    updatePinPositions() {
        this.outputPin.x = this.x + this.radius;
        this.outputPin.y = this.y;
    }

    toggle() {
        this.state = !this.state;
    }

    contains(worldX, worldY) {
        const dx = worldX - this.x;
        const dy = worldY - this.y;
        const hitRadius = 20;
        return (dx * dx + dy * dy) <= (hitRadius * hitRadius);
    }

    hitPin(worldX, worldY) {
        const dx = worldX - this.outputPin.x;
        const dy = worldY - this.outputPin.y;
        return (dx * dx + dy * dy) <= 36 ? this.outputPin : null;
    }

    draw(ctx) {
        this.updatePinPositions();

        // Draw component body
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.state ? '#00ff66' : '#ffd700';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        // Draw the connection pin (Blue dot)
        ctx.beginPath();
        ctx.arc(this.outputPin.x, this.outputPin.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#00f0ff';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
}

// Spawn Input at the current center of the screen viewport
function spawnInput() {
    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;
    const worldCenter = screenToWorld(screenCenterX, screenCenterY);

    const newInput = new InputNode(worldCenter.x, worldCenter.y);
    window.circuitComponents.push(newInput);

    toggleSpawnMenu(false);
}
