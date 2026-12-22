import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from single import interference
from teleport import before_measurement, psi

Q, A, B = 2, 1, 0
check = QuantumCircuit(3)
check.x(Q)
assert Statevector.from_instruction(check).equiv(Statevector.from_label("100"))

for phi in (np.pi / 2, np.pi / 4):
    circuit = QuantumCircuit(1)
    circuit.h(0)
    circuit.p(phi, 0)
    circuit.h(0)
    assert Statevector.from_instruction(circuit).equiv(
        Statevector(interference(phi))
    )

circuit = QuantumCircuit(3)
circuit.ry(np.pi / 3, Q)
circuit.s(Q)
circuit.h(A)
circuit.cx(A, B)
circuit.cx(Q, A)
circuit.h(Q)
state = Statevector.from_instruction(circuit)
assert state.equiv(Statevector(before_measurement()))

for k, row in enumerate(state.data.reshape(4, 2)):
    m, n = divmod(k, 2)
    norm = np.linalg.norm(row)
    assert np.isclose(norm ** 2, 0.25)
    correction = QuantumCircuit(1)
    if n:
        correction.x(0)
    if m:
        correction.z(0)
    out = Statevector(row / norm).evolve(correction)
    assert out.equiv(Statevector(psi))
    print(m, n, out.data)
