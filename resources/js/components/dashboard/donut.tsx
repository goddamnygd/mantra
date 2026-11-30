export type DonutSlice = { label: string; value: number; color: string };

// Smallest share of the ring a slice can take, so tiny values stay visible
const MIN_SHARE = 0.02;

// Share of the ring for each slice; the shares always add up to 1
function ringShares(values: number[]) {
    const total = values.reduce((sum, value) => sum + value, 0);

    if (total <= 0) {
        return values.map(() => 0);
    }

    const shares = values.map((value) =>
        value > 0 ? Math.max(value / total, MIN_SHARE) : 0,
    );

    // Take the extra space added to tiny slices back from the larger ones
    const extra = shares.reduce((sum, share) => sum + share, 0) - 1;
    const spare = shares.reduce(
        (sum, share) => sum + Math.max(share - MIN_SHARE, 0),
        0,
    );

    return shares.map((share) =>
        spare > 0
            ? share - (extra * Math.max(share - MIN_SHARE, 0)) / spare
            : share,
    );
}

// Ring chart drawn with SVG (empty ring when the total is 0)
export function Donut({
    slices,
    centerTop,
    centerBottom,
    size = 160,
}: {
    slices: DonutSlice[];
    centerTop: string;
    centerBottom: string;
    size?: number;
}) {
    const stroke = 24;
    const center = size / 2;
    const radius = (size - stroke) / 2;
    const shares = ringShares(slices.map((slice) => slice.value));

    // Point on the ring; 0 is the top and 1 is a full turn clockwise
    const point = (turn: number) =>
        `${center + radius * Math.sin(turn * 2 * Math.PI)} ${center - radius * Math.cos(turn * 2 * Math.PI)}`;

    // Start and end of each colored arc
    const arcs = slices.map((slice, index) => {
        const start = shares.slice(0, index).reduce((sum, s) => sum + s, 0);

        return { ...slice, start, share: shares[index] };
    });

    return (
        <div className="relative shrink-0" style={{ width: size, height: size }}>
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                aria-hidden="true"
            >
                {/* Background ring */}
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    strokeWidth={stroke}
                    className="stroke-muted dark:stroke-white/10"
                />
                {/* Colored arcs */}
                {arcs.map((arc) => {
                    if (arc.share <= 0) {
                        return null;
                    }

                    // One slice filling the whole ring is a plain circle
                    if (arc.share > 0.9999) {
                        return (
                            <circle
                                key={arc.label}
                                cx={center}
                                cy={center}
                                r={radius}
                                fill="none"
                                stroke={arc.color}
                                strokeWidth={stroke}
                            />
                        );
                    }

                    return (
                        <path
                            key={arc.label}
                            d={`M ${point(arc.start)} A ${radius} ${radius} 0 ${arc.share > 0.5 ? 1 : 0} 1 ${point(arc.start + arc.share)}`}
                            fill="none"
                            stroke={arc.color}
                            strokeWidth={stroke}
                        />
                    );
                })}
            </svg>

            {/* Text in the middle */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base leading-tight font-extrabold">
                    {centerTop}
                </span>
                <span className="text-[11px] text-muted-foreground">
                    {centerBottom}
                </span>
            </div>
        </div>
    );
}