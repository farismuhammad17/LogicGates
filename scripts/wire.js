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

class Wire {
    constructor(fromPin = null, toPin = null) {
        this.fromPin = fromPin; // Output pin start
        this.toPin = toPin;     // Input pin end
        this.tempX = 0;         // Mouse X while dragging an unattached end
        this.tempY = 0;         // Mouse Y while dragging an unattached end
    }

    // Returns whether the wire is currently powered
    getValue() {
        if (!this.fromPin) return false;

        // Support both direct .value properties and .getValue() functions
        if (typeof this.fromPin.getValue === 'function') {
            return Boolean(this.fromPin.getValue());
        }
        return Boolean(this.fromPin.value);
    }

    draw(ctx) {
        // Determine start coordinates (fallback to mouse tempX/Y if dragging unattached start)
        const startX = this.fromPin ? this.fromPin.x : this.tempX;
        const startY = this.fromPin ? this.fromPin.y : this.tempY;

        // Determine end coordinates (fallback to mouse tempX/Y if dragging unattached end)
        const endX = this.toPin ? this.toPin.x : this.tempX;
        const endY = this.toPin ? this.toPin.y : this.tempY;

        // If both ends are missing/not set up yet, don't draw
        if (!this.fromPin && !this.toPin) return;

        ctx.beginPath();
        ctx.moveTo(startX, startY);

        // Clean 90-degree orthogonal routing
        const midX = (startX + endX) / 2;
        ctx.lineTo(midX, startY);
        ctx.lineTo(midX, endY);
        ctx.lineTo(endX, endY);

        ctx.strokeStyle = this.getValue() ? '#00ff66' : '#555566';
        ctx.lineWidth = 3;
        ctx.stroke();
    }
}
