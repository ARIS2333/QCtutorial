# 在 z 基下推导自旋算符 Sx

为什么沿 x 测量会出现 $|0\rangle\pm|1\rangle$？

## 从升降算符出发

取基的顺序为 $|0\rangle=|\uparrow_z\rangle$、$|1\rangle=|\downarrow_z\rangle$。由 $S_\pm=S_x\pm iS_y$，相加得 $S_x=(S_++S_-)/2$。

沿用角动量升降公式，量子数 $s=1/2$，从 $m=-1/2$ 升到 $+1/2$ 的系数为 $\hbar\sqrt{s(s+1)-m(m+1)}=\hbar$。最高态不能再升，降算符是升算符的厄米共轭。把两个基矢的输出依次写成矩阵的两列，

$$
S_+=\hbar\begin{pmatrix}0&1\\0&0\end{pmatrix},\quad
S_-=\hbar\begin{pmatrix}0&0\\1&0\end{pmatrix},\quad
S_x=\frac{\hbar}{2}\begin{pmatrix}0&1\\1&0\end{pmatrix}.
$$

## 求测量基

对列向量 $(a,b)^T$，本征方程给出 $b=2\lambda a/\hbar$ 和 $a=2\lambda b/\hbar$。代回得 $(2\lambda/\hbar)^2=1$。因此 $b=\pm a$，归一化并选取整体相位后，

$$
\lambda_\pm=\pm\hbar/2,\qquad
|\pm\rangle=\frac{|0\rangle\pm|1\rangle}{\sqrt2}.
$$

检验一下，交换两个分量时，加态保持原样，减态整体变号。第二阶段的 Pauli X 门正是无量纲矩阵 $2S_x/\hbar$。

[回到量子比特](../../主线/01-量子计算基础/01-量子比特.md) · [回到纯态与混合态](../量子态/纯态与混合态.md)
