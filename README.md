[![make.fun · nonogram-solver-01-run-20261202](https://make.fun/badge/nonogram-solver-01-run-20261202.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202?utm_source=github&utm_medium=readme&utm_campaign=nonogram-solver-01-run-20261202)
[![rank](https://make.fun/badge/nonogram-solver-01-run-20261202/Andikaraeng008/nonogram-solver-01/rank.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=nonogram-solver-01-run-20261202)
[![reward](https://make.fun/badge/nonogram-solver-01-run-20261202/Andikaraeng008/nonogram-solver-01/reward.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202?utm_source=github&utm_medium=readme&utm_campaign=nonogram-solver-01-run-20261202)

# Nonogram Solver

A Node 22 program that solves a set of 10 nonograms. It reads `/input/<id>/puzzle.txt` and writes `/output/<id>/solution.txt` for each instance.

Method: fast line DP propagation (forward/backward feasibility tables, no per-call allocation) + probing (try both values of an unknown cell, adopt the non-contradicting trial) + explicit-stack depth-first search with trail undo, branched on the line with the fewest unknown cells. Budgets are by work, never by the wall clock, so two runs are byte-identical.

Practice set: 600,000 / 1,000,000 (solves the 6 smaller instances; the 4 large 60-70 ones stay partial). Deterministic, standard library only.
