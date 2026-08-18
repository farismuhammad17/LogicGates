# LogicGates

A small browser tool to simulate logical gates, fit with input and output nodes, wires, and input/output buses. The goal of the project is to be a usable tool for learners new to Computer Science to visualise the flow of logic, since static circuit diagrams are extremely boring. Visual cues and indicators are used throughout the simulation to help users debug their circuits.

<p align="center">
  <img src="assets/readme/fulladder.png" alt="Full Adder" width="70%" /><br>
  <em>Full adder demonstration</em>
</p>

## Features

* **Logic Gates:** It's in the name. All 6 gates (AND, OR, NOT, XOR, NAND, and NOR).
* **Wires:** Wires can be drawn with a simple rule: any output pin can give out an infinite number of wires, but an input pin can only have one wire. This ensures that it is possible to branch the wire from a single node, while at the same time not creating digital short circuits, which, in this case, is just ambigious outputs from multiple inputs.
* **Input & Output:** Obviously, input has to be taken and output should be shown. This is achieved by simple nodes; the input node can be clicked and flipped, while the output node can simple take in some current and display the value on it.
* **Buses:** If you were building something that required multiple inputs/outputs, it is a pain to organised multiple of the aforementioned I/O nodes. Buses are the same as inputs and outputs, except the user may choose whether the bus is input or output, as well as how many inputs or outputs are present. This merely helps with organisation.

## Controls

The program is mostly mouse controlled, but require the keyboard for certain actions.

* **Create new element:** Press "N" (case insensitive) to bring up a menu.
* **Delete element:** Press "d" to toggle "Delete mode"

---

*This project is licensed under the Apache 2.0 license. See [LICENSE](./LICENSE) for more details.*
