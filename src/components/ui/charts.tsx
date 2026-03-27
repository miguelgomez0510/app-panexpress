interface ChartDatum {
  label: string;
  value: number;
  color?: string;
  secondaryValue?: string;
}

function getMax(data: ChartDatum[]) {
  return Math.max(...data.map((item) => item.value), 1);
}

export function VerticalBarChart({ data }: { data: ChartDatum[] }) {
  const maxValue = getMax(data);

  return (
    <div className="flex h-[280px] items-end gap-3">
      {data.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-1 flex-col items-center gap-3">
          <div className="text-xs font-semibold text-stone-500">{item.value.toLocaleString("es-CO")}</div>
          <div className="flex h-full w-full items-end rounded-[22px] border border-[rgba(32,26,18,0.06)] bg-[#faf6ee] p-2">
            <div
              className="w-full rounded-[16px]"
              style={{ height: `${Math.max((item.value / maxValue) * 100, 14)}%`, background: item.color ?? "linear-gradient(180deg, #d8bf84 0%, #8c6d2b 100%)" }}
            />
          </div>
          <div className="line-clamp-2 text-center text-xs text-stone-500">{item.label}</div>
        </div>
      ))}
    </div>
  );
}

export function HorizontalBarChart({ data }: { data: ChartDatum[] }) {
  const maxValue = getMax(data);

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.label} className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-stone-900">{item.label}</p>
              {item.secondaryValue ? <p className="text-xs text-stone-500">{item.secondaryValue}</p> : null}
            </div>
            <p className="text-sm font-semibold text-stone-600">{item.value.toLocaleString("es-CO")}</p>
          </div>
          <div className="h-2.5 rounded-full bg-[#efe6d6]">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.max((item.value / maxValue) * 100, 12)}%`, background: item.color ?? "linear-gradient(90deg, #d9c18a 0%, #8f6b2d 100%)" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DonutChart({ data }: { data: ChartDatum[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const gradient = data
    .reduce<{ segments: string[]; current: number }>(
      (accumulator, item) => {
        const start = (accumulator.current / total) * 360;
        const nextCurrent = accumulator.current + item.value;
        const end = (nextCurrent / total) * 360;
        return {
          current: nextCurrent,
          segments: [...accumulator.segments, `${item.color ?? "#8c6d2b"} ${start}deg ${end}deg`],
        };
      },
      { segments: [], current: 0 },
    )
    .segments
    .join(", ");

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="relative mx-auto h-44 w-44 rounded-full border border-[rgba(32,26,18,0.06)]" style={{ backgroundImage: `conic-gradient(${gradient})` }}>
        <div className="absolute inset-[18%] rounded-full bg-[#fffdfa]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Total</p>
          <p className="text-3xl font-semibold text-stone-950">{total.toLocaleString("es-CO")}</p>
        </div>
      </div>
      <div className="flex-1 space-y-3">
        {data.map((item) => {
          const pct = Math.round((item.value / total) * 100);
          return (
            <div key={item.label} className="flex items-center justify-between gap-3 rounded-2xl border border-[rgba(32,26,18,0.06)] bg-[#faf6ee] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color ?? "#8c6d2b" }} />
                <span className="font-medium text-stone-800">{item.label}</span>
              </div>
              <span className="text-sm text-stone-500">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LineChart({ data }: { data: ChartDatum[] }) {
  const maxValue = getMax(data);
  const width = 420;
  const height = 180;
  const stepX = data.length > 1 ? width / (data.length - 1) : width;

  const points = data
    .map((item, index) => {
      const x = index * stepX;
      const y = height - (item.value / maxValue) * (height - 20) - 10;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[220px] w-full overflow-visible">
        {[0, 1, 2, 3].map((tick) => {
          const y = 20 + (tick * (height - 40)) / 3;
          return <line key={tick} x1="0" x2={width} y1={y} y2={y} stroke="rgba(36,28,18,0.08)" strokeDasharray="4 6" />;
        })}
        <polyline fill="none" stroke="#8c6d2b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" points={points} />
        {data.map((item, index) => {
          const x = index * stepX;
          const y = height - (item.value / maxValue) * (height - 20) - 10;
          return <circle key={item.label} cx={x} cy={y} r="4.5" fill="#fffdfa" stroke="#8c6d2b" strokeWidth="3" />;
        })}
      </svg>
      <div className="grid grid-cols-3 gap-2 text-xs text-stone-500 sm:grid-cols-6">
        {data.map((item) => (
          <div key={item.label} className="rounded-xl border border-[rgba(32,26,18,0.06)] bg-[#faf6ee] px-3 py-2 text-center">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
