"""Compare elapsed-time atlas sampling with advancing one cell for each draw."""
from bisect import bisect_right
from itertools import accumulate
from math import isfinite


class Clip:
    def __init__(self, durations_ms, playback):
        if not durations_ms or not all(isfinite(d) and d > 0 for d in durations_ms):
            raise ValueError("Give each cell a finite positive duration in milliseconds")
        if playback not in ("loop", "once", "pingpong"):
            raise ValueError(f"Unknown playback mode {playback}")
        self.cells = list(range(len(durations_ms)))
        if playback == "pingpong":
            self.cells.extend(reversed(self.cells[1:-1]))
        self.ends = list(accumulate(durations_ms[cell] for cell in self.cells))
        self.hold_last = playback == "once"

    def cell_at(self, elapsed_ms):
        if not isfinite(elapsed_ms):
            raise ValueError("Expected a finite elapsed time in milliseconds")
        if elapsed_ms < 0:
            return None
        duration = self.ends[-1]
        if self.hold_last and elapsed_ms >= duration:
            return self.cells[-1]
        phase = elapsed_ms % duration
        return self.cells[bisect_right(self.ends, phase)]


def main():
    holds = [80, 40, 180, 100]
    loop = Clip(holds, "loop")
    once = Clip(holds, "once")
    pingpong = Clip(holds, "pingpong")
    # Each schedule starts with cell 0 at the action onset and ends at 200 ms.
    schedules = [
        ("30 Hz", [1000 * i / 30 for i in range(1, 7)], 2),
        ("60 Hz", [1000 * i / 60 for i in range(1, 13)], 0),
        ("long frame", [16, 52, 200], 3),
    ]
    print("schedule    draws   elapsed cell   one cell per draw")
    for name, draws, expected_counter in schedules:
        sampled = [loop.cell_at(timestamp) for timestamp in draws]
        count_driven = len(draws) % len(holds)
        assert sampled[-1] == 2 and count_driven == expected_counter, name
        print(f"{name:11} {len(draws):5} {sampled[-1]:14} {count_driven:19}")

    # Sampling both sides of the turnaround and wrap exposes doubled endpoints.
    checkpoints = [-1, 0, 79, 80, 119, 120, 299, 300, 399, 400, 579, 580, 619, 620]
    expected = [
        (loop, [None, 0, 0, 1, 1, 2, 2, 3, 3, 0, 2, 2, 2, 2]),
        (once, [None, 0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 3]),
        (pingpong, [None, 0, 0, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 0]),
    ]
    for clip, cells in expected:
        assert [clip.cell_at(t) for t in checkpoints] == cells, cells
    equal_hold_cell = (130 * len(holds)) // sum(holds)
    assert (loop.cell_at(130), equal_hold_cell) == (2, 1)
    assert Clip([80], "pingpong").cell_at(800) == 0
    print(f"at 130 ms           authored cell {loop.cell_at(130)}, equal holds cell {equal_hold_cell}")
    print(f"loop ends (ms)      {loop.ends}")
    print(f"pingpong cells      {pingpong.cells}")
    print(f"pingpong ends (ms)  {pingpong.ends}")
    print(f"once at 620 ms      {once.cell_at(620)}")


if __name__ == "__main__":
    main()
