"""Replay identical input edges on a 100 Hz flat-platform motor at two display rates."""
from collections import deque


STEP_MS = 10
GRACE_MS = 80
BUFFER_MS = 60


def replay(hz, height_mm, ledge, press_times, grace_in_draws=False):
    # 10 mm/tick horizontally. Vertical delta is in mm/tick, gravity in mm/tick².
    x = -100
    y = height_mm
    vertical_delta = 0
    grounded = y == 0
    last_support = 0 if grounded else None
    grace = 6 if grace_in_draws else GRACE_MS
    presses = deque(press_times)
    request_until = None
    jumps, landings = [], []
    now = 0

    for draw in range(1, hz + 1):
        # The next fixed tick is due when it ends at/before this render timestamp.
        # Cross-multiplication keeps the one-second replay exact at fractional rates.
        while (now + STEP_MS) * hz <= draw * 1000:
            now += STEP_MS
            clock = draw if grace_in_draws else now
            while presses and presses[0] <= now:
                request_until = presses.popleft() + BUFFER_MS
            x += 10
            vertical_delta -= 2
            y += vertical_delta
            floor_exists = not ledge or x < 0
            supported = floor_exists and y <= 0 and vertical_delta <= 0
            if supported:
                if not grounded:
                    landings.append(now)
                y = vertical_delta = 0
                last_support = clock
            grounded = supported

            if request_until is not None and now > request_until:
                request_until = None
            can_jump = last_support is not None and clock - last_support <= grace
            if request_until is not None and can_jump:
                jumps.append(now)
                vertical_delta = 40
                grounded = False
                last_support = None
                request_until = None
    return jumps, landings


def main():
    trials = [
        ("depart then tap", 0, True, [153], [160]),
        ("late after edge", 0, True, [193], []),
        ("second tap in air", 0, True, [153, 172], [160]),
        ("press before landing", 300, False, [137], [170]),
        ("expired before landing", 300, False, [95], []),
    ]
    print("scenario                  30 Hz jumps    144 Hz jumps   time unit: ms")
    for name, height, ledge, presses, expected in trials:
        results = [replay(hz, height, ledge, presses) for hz in (30, 144)]
        assert results[0] == results[1], (name, results)
        jumps, landings = results[0]
        assert jumps == expected, (name, jumps)
        if not ledge:
            assert landings[0] == 170, (name, landings)
        print(f"{name:24} {str(jumps):14} {results[1][0]}")

    control = [replay(hz, 0, True, [153], grace_in_draws=True)[0] for hz in (30, 144)]
    assert control == [[160], []], control
    print(f"{'six-draw grace control':24} {str(control[0]):14} {control[1]}")


if __name__ == "__main__":
    main()
