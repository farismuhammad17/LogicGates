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

class OutputNode {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 14;
        this.state = false;
        this.isDragging = false;

        // Input pin position relative to center
        this.inputPin = {
            owner: this,
            x: this.x - this.radius,
            y: this.y,
            isOutput: false
        };
    }

    updatePinPositions() {
        this.inputPin.x = this.x - this.radius;
        this.inputPin.y = this.y;
    }

    update(value) {
        this.state = Boolean(value);
    }

    contains(worldX, worldY) {
        const dx = worldX - this.x;
        const dy = worldY - this.y;
        return (dx * dx + dy * dy) <= (this.radius * this.radius);
    }

    hitPin(worldX, worldY) {
        const dx = worldX - this.inputPin.x;
        const dy = worldY - this.inputPin.y;
        return (dx * dx + dy * dy) <= 36 ? this.inputPin : null;
    }

    draw(ctx) {
        this.updatePinPositions();

        // Draw component body
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.state ? '#00f0ff' : '#2a2a32';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        // Draw the connection pin (Blue dot)
        ctx.beginPath();
        ctx.arc(this.inputPin.x, this.inputPin.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#00f0ff';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
}

// Spawn Output at the current center of the screen viewport
function spawnOutput() {
    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;
    const worldCenter = screenToWorld(screenCenterX, screenCenterY);

    const newOutput = new OutputNode(worldCenter.x, worldCenter.y);
    window.circuitComponents.push(newOutput);

    toggleSpawnMenu(false);
}
