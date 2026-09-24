import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface BpiProgressionChartProps {
  currentBpi: number;
}

interface BpiPoint {
  date: Date;
  bpi: number;
}

export const BpiProgressionChart: React.FC<BpiProgressionChartProps> = ({ currentBpi }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous SVG contents
    d3.select(svgRef.current).selectAll('*').remove();

    // Generate 30 days of data ending today
    const data: BpiPoint[] = [];
    const now = new Date();
    const baseBpi = Math.max(100, currentBpi - 80);

    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      // Generate a smooth rising curve leading to current BPI
      const progress = (30 - i) / 30;
      const noise = (Math.sin(i * 0.8) * 25) + (Math.cos(i * 1.5) * 15);
      const bpiVal = Math.round(
        i === 0 ? currentBpi : Math.max(100, Math.min(1000, baseBpi + progress * (currentBpi - baseBpi) + noise))
      );
      data.push({ date, bpi: bpiVal });
    }

    // Set chart dimensions
    const width = 360;
    const height = 160;
    const margin = { top: 15, right: 15, bottom: 25, left: 35 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3
      .select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('width', '100%')
      .attr('height', '100%')
      .style('overflow', 'visible');

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Define X & Y Scales
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(data, (d) => d.date) as [Date, Date])
      .range([0, innerWidth]);

    const yExtent = d3.extent(data, (d) => d.bpi) as [number, number];
    const yScale = d3
      .scaleLinear()
      .domain([Math.max(100, yExtent[0] - 50), Math.min(1000, yExtent[1] + 50)])
      .range([innerHeight, 0]);

    // Gradient definition for area fill
    const defs = svg.append('defs');
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'bpi-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.4);

    gradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.0);

    // Area Generator
    const area = d3
      .area<BpiPoint>()
      .x((d) => xScale(d.date))
      .y0(innerHeight)
      .y1((d) => yScale(d.bpi))
      .curve(d3.curveMonotoneX);

    // Line Generator
    const line = d3
      .line<BpiPoint>()
      .x((d) => xScale(d.date))
      .y((d) => yScale(d.bpi))
      .curve(d3.curveMonotoneX);

    // Draw Gradient Area
    g.append('path')
      .datum(data)
      .attr('fill', 'url(#bpi-gradient)')
      .attr('d', area);

    // Draw Line
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // X Axis
    const xAxis = d3
      .axisBottom<Date>(xScale)
      .ticks(4)
      .tickFormat(d3.timeFormat('%b %d') as any);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '9px')
      .style('font-family', 'monospace');

    g.selectAll('.domain, .tick line').style('stroke', '#334155');

    // Y Axis
    const yAxis = d3.axisLeft(yScale).ticks(3);

    g.append('g')
      .call(yAxis)
      .selectAll('text')
      .style('fill', '#94a3b8')
      .style('font-size', '9px')
      .style('font-family', 'monospace');

    // Endpoint Highlight Circle
    const lastPoint = data[data.length - 1];
    g.append('circle')
      .attr('cx', xScale(lastPoint.date))
      .attr('cy', yScale(lastPoint.bpi))
      .attr('r', 4)
      .attr('fill', '#10b981')
      .attr('stroke', '#020617')
      .attr('stroke-width', 2);
  }, [currentBpi]);

  return (
    <div className="w-full bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
        <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
          30-Day BPI Progression (D3.js)
        </span>
        <span className="text-[10px] text-emerald-400 font-mono font-bold">
          Current: {Math.round(currentBpi)} pts
        </span>
      </div>
      <div className="w-full h-36 flex items-center justify-center">
        <svg ref={svgRef} className="w-full h-full" />
      </div>
    </div>
  );
};
