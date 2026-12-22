import numpy as np
from single import H, zero

I = np.eye(2)
X = np.array([[0, 1], [1, 0]])
Z = np.diag([1, -1])
CX = np.eye(4)[[0, 1, 3, 2]]
psi = np.array([np.sqrt(3), 1j]) / 2


def before_measurement():
    bell = CX @ np.kron(H, I) @ np.kron(zero, zero)
    state = np.kron(psi, bell)
    state = np.kron(CX, I) @ state
    return np.kron(H, np.eye(4)) @ state


if __name__ == "__main__":
    for k, row in enumerate(before_measurement().reshape(4, 2)):
        m, n = divmod(k, 2)
        p = np.vdot(row, row).real
        assert np.isclose(p, 0.25)
        bob = row / np.sqrt(p)
        if n:
            bob = X @ bob
        if m:
            bob = Z @ bob
        fidelity = abs(np.vdot(psi, bob)) ** 2
        assert np.isclose(fidelity, 1)
        print(m, n, p, fidelity)
