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

  const generatePast30Days = (): HeatmapDay[] => {
    const days: HeatmapDay[] = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);

      const baseVal = bpi > 100 ? bpi : 650;
      const wave = Math.sin(d.getDate() * 0.5) * 50 + Math.cos(d.getDay() * 0.8) * 35;

      const isRestDay = d.getDate() % 7 === 1 || d.getDate() % 11 === 0;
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

    const container = d3.select(svgRef.current);
    container.selectAll('*').remove();

    const data = generatePast30Days();
    const margin = { top: 10, right: 10, bottom: 10, left: 26 };
    const width = 310 - margin.left - margin.right;
    const height = 150 - margin.top - margin.bottom;

    const svg = container
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const cellSize = 14;
    const cellGap = 4;
    const dayLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    svg
      .selectAll('.day-label')
      .data(dayLabels)
      .enter()
      .append('text')
      .attr('class', 'day-label')
      .attr('x', -8)
      .attr('y', (d, i) => i * (cellSize + cellGap) + cellSize / 2 + 3)
      .attr('text-anchor', 'end')
      .style('font-size', '9px')
      .style('fill', '#7C7B99')
      .style('font-weight', '700')
      .text((d, i) => (i % 2 === 1 ? d : ''));

    const colorScale = d3
      .scaleThreshold<number, string>()
      .domain([1, 500, 650, 750, 850])
      .range([
        '#F1F0F7',
        '#EFEBFF',
        '#C4B5FD',
        '#818CF8',
        '#635BFF',
        '#10B981',
      ]);

    const getWeekIndex = (d: Date, firstDate: Date) => {
      const msDiff = d.getTime() - firstDate.getTime();
      const daysDiff = Math.floor(msDiff / (1000 * 60 * 60 * 24));
      const startDayOffset = firstDate.getDay();
      return Math.floor((daysDiff + startDayOffset) / 7);
    };

    const firstDate = data[0].date;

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
      .attr('rx', 4)
      .attr('ry', 4)
      .style('fill', (d) => colorScale(d.score))
      .style('stroke', '#FFFFFF')
      .style('stroke-width', '1px')
      .style('cursor', 'pointer')
      .on('mouseover', (event: MouseEvent, d) => {
        d3.select(event.currentTarget as SVGRectElement)
          .style('stroke', '#F97360')
          .style('stroke-width', '2px');
        setHoveredDay(d);
      })
      .on('mouseleave', (event: MouseEvent) => {
        d3.select(event.currentTarget as SVGRectElement)
          .style('stroke', '#FFFFFF')
          .style('stroke-width', '1px');
        setHoveredDay(null);
      });
  }, [bpi]);

  return (
    <div className="bg-white p-5 rounded-3xl border border-[#E8E8F0] space-y-3 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#E8E8F0] pb-2.5">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#635BFF]" />
          <span className="text-xs text-[#1E1B4B] uppercase font-extrabold tracking-wider">
            30-Day Activity Heatmap
          </span>
        </div>
        <span
          className="cursor-pointer text-[#7C7B99] hover:text-[#1E1B4B] flex items-center"
          title="Each square represents one day of training. Brighter violet and emerald squares indicate higher BPI."
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </span>
      </div>

      <div className="flex flex-col items-center justify-center">
        <svg ref={svgRef} className="mx-auto select-none" />

        <div className="w-full h-8 flex items-center justify-center mt-2 border-t border-[#E8E8F0] pt-2 text-xs tabular-nums">
          {hoveredDay ? (
            <div className="flex items-center gap-2.5 text-[#1E1B4B]">
              <span className="font-bold text-[#5C5B7A]">{hoveredDay.dateStr}:</span>
              {hoveredDay.score > 0 ? (
                <>
                  <span className="text-[#059669] font-extrabold">BPI {hoveredDay.score}</span>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="text-[#635BFF] font-bold">{hoveredDay.activityCount} trials</span>
                </>
              ) : (
                <span className="text-[#7C7B99] italic">Rest Day</span>
              )}
            </div>
          ) : (
            <span className="text-[#7C7B99] text-[11px]">
              Hover squares to inspect daily scores
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] font-bold text-[#7C7B99] pt-1 border-t border-[#F1F0F7]">
        <span>Rest</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-[#F1F0F7] rounded-sm" />
          <div className="w-3 h-3 bg-[#EFEBFF] rounded-sm" />
          <div className="w-3 h-3 bg-[#C4B5FD] rounded-sm" />
          <div className="w-3 h-3 bg-[#818CF8] rounded-sm" />
          <div className="w-3 h-3 bg-[#635BFF] rounded-sm" />
          <div className="w-3 h-3 bg-[#10B981] rounded-sm" />
        </div>
        <span>Peak BPI</span>
      </div>
    </div>
  );
};
