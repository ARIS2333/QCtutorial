import numpy as np

zero = np.array([1, 0], dtype=complex)
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)


def interference(phi):
    phase = np.diag([1, np.exp(1j * phi)])
    return H @ phase @ H @ zero


if __name__ == "__main__":
    rng = np.random.default_rng(42)
    for phi in (np.pi / 2, np.pi / 4):
        state = interference(phi)
        p = np.abs(state) ** 2
        assert np.isclose(np.vdot(state, state), 1)
        assert np.isclose(p[1], np.sin(phi / 2) ** 2)
        print(p, rng.multinomial(1024, p))
