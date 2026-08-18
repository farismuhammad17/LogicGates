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

const spawnMenu = document.getElementById('spawnMenu');

function toggleSpawnMenu(forceState) {
    const isVisible = spawnMenu.style.display === 'block';
    const newState = forceState !== undefined ? forceState : !isVisible;
    spawnMenu.style.display = newState ? 'block' : 'none';
}

// Global Key Listener for 'N' and 'Escape'
window.addEventListener('keydown', (e) => {
    if (e.key === 'n' || e.key === 'N') {
        if (e.target.tagName === 'INPUT') return;
        toggleSpawnMenu();
    } else if (e.key === 'Escape') {
        toggleSpawnMenu(false);
    }
});

// --- Bus ---

// Switch view to show the bus configuration inputs
function showBusConfig() {
    document.getElementById('mainSpawnItems').style.display = 'none';
    document.getElementById('busConfigModal').style.display = 'block';
}

// Switch back to the main menu items
function hideBusConfig() {
    document.getElementById('busConfigModal').style.display = 'none';
    document.getElementById('mainSpawnItems').style.display = 'flex';
}

// Read configs, instantiate your BusBlock class, and close menu
function confirmSpawnBus() {
    const type = document.getElementById('busTypeSelect').value;
    const bits = parseInt(document.getElementById('busWidthInput').value, 10) || 4;

    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;
    const worldCenter = screenToWorld(screenCenterX, screenCenterY);

    const newBus = new BusBlock(worldCenter.x, worldCenter.y, type, bits);
    window.circuitComponents.push(newBus);

    // Reset view state and close menu
    hideBusConfig();
    toggleSpawnMenu(false);
}

// Make sure your main toggle resets the sub-menu if closed
function toggleSpawnMenu(forceState) {
    const spawnMenu = document.getElementById('spawnMenu');
    const isVisible = spawnMenu.style.display === 'block';
    const newState = forceState !== undefined ? forceState : !isVisible;

    spawnMenu.style.display = newState ? 'block' : 'none';

    // If closing, ensure it resets back to the main items view for next time
    if (!newState) {
        hideBusConfig();
    }
}
