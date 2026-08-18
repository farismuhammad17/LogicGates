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

const canvas = document.getElementById('circuitCanvas');
const ctx = canvas.getContext('2d');

// Camera State
let panX = 0;
let panY = 0;
let zoom = 1.0;

// Interaction State
let isPanning = false;
let draggedNode = null;
let startMouseX = 0;
let startMouseY = 0;
let isDeleteMode = false;

// Globals
window.circuitComponents = [];
window.circuitWires = [];
let activeWire = null; // Currently dragging wire

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function screenToWorld(screenX, screenY) {
    return {
        x: (screenX - panX) / zoom,
        y: (screenY - panY) / zoom
    };
}

window.addEventListener('keydown', (e) => {
    // Don't trigger if user is typing in an input field (like the bus width selector)
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

    if (e.key.toLowerCase() === 'd') {
        isDeleteMode = !isDeleteMode;

        // Toggle UI Indicator visibility
        const indicator = document.getElementById('deleteModeIndicator');
        if (indicator) {
            indicator.style.display = isDeleteMode ? 'block' : 'none';
        }

        // Clear any active wiring/dragging if entering delete mode
        if (isDeleteMode) {
            activeWire = null;
            draggedNode = null;
            isPanning = false;
        }
    }
});

canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return; // Only left click

    const worldMouse = screenToWorld(e.clientX, e.clientY);

    if (isDeleteMode) {
        // Check if clicking any component (Gates, Buses, Inputs, Outputs)
        for (let i = window.circuitComponents.length - 1; i >= 0; i--) {
            const comp = window.circuitComponents[i];

            if (comp.contains(worldMouse.x, worldMouse.y)) {
                // Remove any wires connected to this component's pins first to prevent dangling references
                window.circuitWires = window.circuitWires.filter(w => {
                    const involvesPin = (pin) => pin && pin.owner === comp;
                    return !(involvesPin(w.fromPin) || involvesPin(w.toPin));
                });

                // Remove the component itself
                window.circuitComponents.splice(i, 1);
                return;
            }
        }

        // Check if clicking any Wire (using distance to line segment)
        for (let i = window.circuitWires.length - 1; i >= 0; i--) {
            const wire = window.circuitWires[i];
            if (wire.contains && wire.contains(worldMouse.x, worldMouse.y)) {
                window.circuitWires.splice(i, 1);
                return;
            }
        }

        return; // Consume the click so it doesn't drag/pan while in delete mode
    }

    // Check if clicking ANY pin
    for (const comp of window.circuitComponents) {
        if (typeof comp.hitPin === 'function') {
            const clickedPin = comp.hitPin(worldMouse.x, worldMouse.y);

            if (clickedPin) {
                if (clickedPin.isOutput) {
                    // Always allow dragging a brand-new wire out of ANY output pin
                    activeWire = new Wire(clickedPin);
                    window.circuitWires.push(activeWire);
                } else {
                    // Check if something is already plugged into this input pin
                    const existingWireIndex = window.circuitWires.findIndex(w => w.toPin === clickedPin);

                    if (existingWireIndex !== -1) {
                        // Unplug the existing wire so the user can re-route it
                        activeWire = window.circuitWires[existingWireIndex];
                        window.circuitWires.splice(existingWireIndex, 1);
                        activeWire.toPin = null;
                    } else {
                        // Or start a new wire backward from an empty input pin
                        activeWire = new Wire(null, clickedPin);
                        window.circuitWires.push(activeWire);
                    }
                }

                return;
            }
        }
    }

    // Check if clicking an existing component to drag it
    for (let i = window.circuitComponents.length - 1; i >= 0; i--) {
        const comp = window.circuitComponents[i];

        if (comp.contains(worldMouse.x, worldMouse.y)) {
            draggedNode = comp;
            draggedNode.isDragging = true;
            draggedNode.dragOffsetX = worldMouse.x - comp.x;
            draggedNode.dragOffsetY = worldMouse.y - comp.y;

            if (typeof comp.toggle === 'function' && comp.type === 'INPUT') {
                comp.toggle(worldMouse.x, worldMouse.y);
            }

            return;
        }
    }

    // Otherwise, pan camera workspace
    isPanning = true;
    startMouseX = e.clientX - panX;
    startMouseY = e.clientY - panY;
});

window.addEventListener('mouseup', (e) => {
    const worldMouse = screenToWorld(e.clientX, e.clientY);

    if (activeWire) {
        for (const comp of window.circuitComponents) {
            if (typeof comp.hitPin === 'function') {
                const targetPin = comp.hitPin(worldMouse.x, worldMouse.y);
                if (targetPin) {
                    // If we started with an input pin (fromPin is null),
                    // dropping on a target assigns it.
                    // Or if we started from an output pin (toPin is null), dropping assigns toPin.
                    if (activeWire.fromPin === null && targetPin.isOutput) {
                        activeWire.fromPin = targetPin;
                    } else if (activeWire.toPin === null && !targetPin.isOutput) {
                        activeWire.toPin = targetPin;
                    }
                }
            }
        }

        if (activeWire.fromPin && activeWire.toPin) {
            if (!activeWire.toPin.isOutput) {
                const conflictingWireIndex = window.circuitWires.findIndex(
                    w => w !== activeWire && w.toPin === activeWire.toPin
                );

                if (conflictingWireIndex !== -1) {
                    window.circuitWires.splice(conflictingWireIndex, 1);
                }
            }
        }

        // Cleanup incomplete wires (dropped in empty space)
        if (!activeWire.fromPin || !activeWire.toPin) {
            window.circuitWires = window.circuitWires.filter(w => w !== activeWire);
        }

        activeWire = null;
    }

    if (draggedNode) {
        const dx = worldMouse.x - draggedNode.x;
        const dy = worldMouse.y - draggedNode.y;

        if (Math.sqrt(dx * dx + dy * dy) < 5) {
            if (typeof draggedNode.toggle === 'function') {
                draggedNode.toggle(worldMouse.x, worldMouse.y);
            }
        }

        draggedNode.isDragging = false;
        draggedNode = null;
    }

    isPanning = false;
});

window.addEventListener('mousemove', (e) => {
    const worldMouse = screenToWorld(e.clientX, e.clientY);

    // If currently dragging a wire, update its unattached end coordinates
    if (activeWire) {
        activeWire.tempX = worldMouse.x;
        activeWire.tempY = worldMouse.y;
        return;
    }

    // If dragging a node, update its position
    if (draggedNode && draggedNode.isDragging) {
        draggedNode.x = worldMouse.x - draggedNode.dragOffsetX;
        draggedNode.y = worldMouse.y - draggedNode.dragOffsetY;
        return;
    }

    // Otherwise if panning canvas
    if (!isPanning) return;
    panX = e.clientX - startMouseX;
    panY = e.clientY - startMouseY;
});

// Mouse-centered Zooming via Scroll Wheel
canvas.addEventListener('wheel', (e) => {
    e.preventDefault();

    const zoomFactor = 1.1;
    const oldZoom = zoom;

    if (e.deltaY < 0) {
        zoom *= zoomFactor;
    } else {
        zoom /= zoomFactor;
    }

    zoom = Math.max(0.1, Math.min(10.0, zoom));

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    panX = mouseX - (mouseX - panX) * (zoom / oldZoom);
    panY = mouseY - (mouseY - panY) * (zoom / oldZoom);
}, { passive: false });

function render() {
    const dpr = window.devicePixelRatio || 1;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);

    // Render all wires first so they appear behind components
    for (const wire of window.circuitWires) {
        wire.draw(ctx);
    }

    // Render all components in the circuit
    for (const comp of window.circuitComponents) {
        // Feed power to Gates
        if (comp.inputs) {
            for (const pin of comp.inputs) {
                const connectedWire = window.circuitWires.find(w => w.toPin === pin);
                pin.value = connectedWire ? connectedWire.getValue() : false;
            }
        }

        // Feed power to OutputNodes
        else if (comp.inputPin) {
            const connectedWire = window.circuitWires.find(w => w.toPin === comp.inputPin);
            comp.update(connectedWire ? connectedWire.getValue() : false);
        }

        // Feed power to Buses
        else if (comp.pins && comp.type === 'OUTPUT') {
            for (const pin of comp.pins) {
                const connectedWire = window.circuitWires.find(w => w.toPin === pin);
                pin.value = connectedWire ? connectedWire.getValue() : false;
            }
        }

        // Feed power from Buses
        else if (comp.pins && comp.type === 'INPUT') {
            for (const pin of comp.pins) {
                pin.value = pin.getValue;
            }
        }

        // Evaluate logic if it's a gate
        if (typeof comp.evaluate === 'function') {
            comp.evaluate();
        }

        comp.draw(ctx);

        if (isDeleteMode) {
            ctx.save();
            let badgeX = comp.x + (comp.width || comp.radius || 20);
            let badgeY = comp.y - 5;

            ctx.beginPath();
            ctx.arc(badgeX, badgeY, 9, 0, Math.PI * 2);
            ctx.fillStyle = '#ff3333';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('x', badgeX, badgeY);
            ctx.restore();
        }
    }

    ctx.restore();

    requestAnimationFrame(render);
}

requestAnimationFrame(render);
