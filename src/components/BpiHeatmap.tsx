import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Calendar, HelpCircle } from 'lucide-react';

interface BpiHeatmapProps {
  bpi: number;
}

interface HeatmapDay {
  date: Date;
  dateStr: string;
  score: number;
  activityCount: number;
}

export const BpiHeatmap: React.FC<BpiHeatmapProps> = ({ bpi }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);

  // Generate 30 days of data ending today
  const generatePast30Days = (): HeatmapDay[] => {
    const days: HeatmapDay[] = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);

      // Create a beautiful, organic cognitive flow pattern
      // Standard sinewave variation representing typical cognitive fatigue and peaks, anchored by the current BPI score
      const baseVal = bpi > 100 ? bpi : 650;
      const wave = Math.sin(d.getDate() * 0.5) * 50 + Math.cos(d.getDay() * 0.8) * 35;
      
      // Random resting/no-training days (e.g. 20% of days)
      const isRestDay = (d.getDate() % 7 === 1) || (d.getDate() % 11 === 0);
      const score = isRestDay ? 0 : Math.round(Math.max(400, Math.min(1000, baseVal + wave)));
      const activityCount = isRestDay ? 0 : Math.floor(2 + (d.getDate() % 5));

      days.push({
        date: d,
        dateStr: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        score,
        activityCount,
      });
    }
    return days;
  };

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous drawing
    const container = d3.select(svgRef.current);
    container.selectAll('*').remove();

    const data = generatePast30Days();

    // Map the 30 days into a 7-column grid representing day of week (0 = Sun, ..., 6 = Sat)
    // To fit a compact sidebar overlay perfectly, we define widths
    const margin = { top: 10, right: 10, bottom: 10, left: 25 };
    const width = 310 - margin.left - margin.right;
    const height = 150 - margin.top - margin.bottom;

    const svg = container
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Grid details
    const cellSize = 14;
    const cellGap = 4;

    // 7 rows (Days of week Sun-Sat) by 5 columns (weeks)
    const dayLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    // Draw day of week labels on left
    svg
      .selectAll('.day-label')
      .data(dayLabels)
      .enter()
      .append('text')
      .attr('class', 'day-label')
      .attr('x', -8)
      .attr('y', (d, i) => i * (cellSize + cellGap) + cellSize / 2 + 3)
      .attr('text-anchor', 'end')
      .style('font-size', '8px')
      .style('font-family', 'monospace')
      .style('fill', '#94a3b8')
      .style('font-weight', 'bold')
      .text((d, i) => (i % 2 === 1 ? d : '')); // Only label Mo, We, Fr for cleaner aesthetic

    // Define color scale for BPI ranges
    // Slate-900 baseline to energetic emerald/cyan tones for peak cognitive BPI scores
    const colorScale = d3
      .scaleThreshold<number, string>()
      .domain([1, 500, 650, 750, 850])
      .range([
        '#0f172a', // 0 score (rest day)
        '#1e293b', // < 500 (low focus/fatigued)
        '#1e3a8a', // 500-650 (steady practitioner)
        '#3b82f6', // 650-750 (strategist peak)
        '#8b5cf6', // 750-850 (master)
        '#10b981', // > 850 (grandmaster)
      ]);

    // Calculate grid coordinates
    const getWeekIndex = (d: Date, firstDate: Date) => {
      const msDiff = d.getTime() - firstDate.getTime();
      const daysDiff = Math.floor(msDiff / (1000 * 60 * 60 * 24));
      // Anchor columns by first date's day offset
      const startDayOffset = firstDate.getDay();
      return Math.floor((daysDiff + startDayOffset) / 7);
    };

    const firstDate = data[0].date;

    // Draw cells
    svg
      .selectAll('.cell')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'cell')
      .attr('width', cellSize)
      .attr('height', cellSize)
      .attr('x', (d) => getWeekIndex(d.date, firstDate) * (cellSize + cellGap))
      .attr('y', (d) => d.date.getDay() * (cellSize + cellGap))
      .attr('rx', 3)
      .attr('ry', 3)
      .style('fill', (d) => colorScale(d.score))
      .style('stroke', '#1e293b')
      .style('stroke-width', '1px')
      .style('cursor', 'pointer')
      .on('mouseover', (event: MouseEvent, d) => {
        d3.select(event.currentTarget as SVGRectElement)
          .style('stroke', '#f59e0b')
          .style('stroke-width', '1.5px');
        setHoveredDay(d);
      })
      .on('mouseleave', (event: MouseEvent) => {
        d3.select(event.currentTarget as SVGRectElement)
          .style('stroke', '#1e293b')
          .style('stroke-width', '1px');
        setHoveredDay(null);
      });
  }, [bpi]);

  return (
    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 shadow-inner">
      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
            30-Day Cognitive Heatmap
          </span>
        </div>
        <span
          className="cursor-pointer text-slate-500 hover:text-slate-300 flex items-center"
          title="Each block represents a calendar day of cognitive performance. Muted squares are resting days; brighter colors indicate peak BPI achievement!"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </span>
      </div>

      <div className="flex flex-col items-center justify-center">
        <svg ref={svgRef} className="mx-auto select-none" />

        {/* Dynamic Tooltip Info Display Bar */}
        <div className="w-full h-8 flex items-center justify-center mt-2 border-t border-slate-900 pt-2 text-[10px] font-mono">
          {hoveredDay ? (
            <div className="flex items-center gap-3 text-slate-300">
              <span className="font-bold text-slate-400">{hoveredDay.dateStr}:</span>
              {hoveredDay.score > 0 ? (
                <>
                  <span className="text-emerald-400 font-bold">BPI {hoveredDay.score} pts</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-indigo-400">{hoveredDay.activityCount} trials</span>
                </>
              ) : (
                <span className="text-slate-500 italic">Rest / Recovery Day</span>
              )}
            </div>
          ) : (
            <span className="text-slate-500 italic">Hover blocks to inspect daily cognitive status</span>
          )}
        </div>
      </div>

      {/* Mini Color Legend */}
      <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 pt-1.5 border-t border-slate-900/50">
        <span>Muted / Rest</span>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 bg-[#0f172a] rounded-sm" />
          <div className="w-2.5 h-2.5 bg-[#1e293b] rounded-sm" />
          <div className="w-2.5 h-2.5 bg-[#1e3a8a] rounded-sm" />
          <div className="w-2.5 h-2.5 bg-[#3b82f6] rounded-sm" />
          <div className="w-2.5 h-2.5 bg-[#8b5cf6] rounded-sm" />
          <div className="w-2.5 h-2.5 bg-[#10b981] rounded-sm" />
        </div>
        <span>Peak Performance</span>
      </div>
    </div>
  );
};
