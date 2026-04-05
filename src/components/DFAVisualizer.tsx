import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { State } from '../lib/regex-utils';

interface DFAVisualizerProps {
  data: {
    nodes: { id: State; isStart: boolean; isAccept: boolean }[];
    links: { source: State; target: State; label: string }[];
  };
  isDark: boolean;
}

const DFAVisualizer: React.FC<DFAVisualizerProps> = ({ data, isDark }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 800;
    const height = 500;
    const nodeRadius = 25;

    const goldColor = '#FFD700';
    const darkBlueColor = '#001f3f';
    const textColor = isDark ? goldColor : darkBlueColor;
    const strokeColor = isDark ? goldColor : darkBlueColor;

    // Define marker for arrows
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', nodeRadius + 10)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
      .attr('fill', strokeColor)
      .style('stroke', 'none');

    const simulation = d3.forceSimulation(data.nodes as any)
      .force('link', d3.forceLink(data.links).id((d: any) => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-500))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(nodeRadius * 2));

    const g = svg.append('g');

    // Add zoom behavior
    svg.call(d3.zoom<SVGSVGElement, unknown>().on('zoom', (event) => {
      g.attr('transform', event.transform);
    }));

    const link = g.append('g')
      .selectAll('path')
      .data(data.links)
      .enter().append('path')
      .attr('fill', 'none')
      .attr('stroke', strokeColor)
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    const linkLabel = g.append('g')
      .selectAll('text')
      .data(data.links)
      .enter().append('text')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('fill', textColor)
      .attr('text-anchor', 'middle')
      .text((d: any) => d.label);

    const node = g.append('g')
      .selectAll('g')
      .data(data.nodes)
      .enter().append('g')
      .call(d3.drag<SVGGElement, any>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    node.append('circle')
      .attr('r', nodeRadius)
      .attr('fill', isDark ? darkBlueColor : 'rgba(255, 215, 0, 0.2)')
      .attr('stroke', strokeColor)
      .attr('stroke-width', 2);

    // Double circle for accept states
    node.filter((d: any) => d.isAccept)
      .append('circle')
      .attr('r', nodeRadius - 5)
      .attr('fill', 'none')
      .attr('stroke', strokeColor)
      .attr('stroke-width', 1);

    // Start arrow
    node.filter((d: any) => d.isStart)
      .append('path')
      .attr('d', `M -${nodeRadius + 20} 0 L -${nodeRadius} 0`)
      .attr('stroke', strokeColor)
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    node.append('text')
      .attr('dy', '.35em')
      .attr('text-anchor', 'middle')
      .attr('fill', textColor)
      .attr('font-weight', 'bold')
      .text((d: any) => `q${d.id}`);

    simulation.on('tick', () => {
      link.attr('d', (d: any) => {
        const dx = d.target.x - d.source.x;
        const dy = d.target.y - d.source.y;
        const dr = Math.sqrt(dx * dx + dy * dy);
        
        // Self-loop
        if (d.source.id === d.target.id) {
          const x1 = d.source.x;
          const y1 = d.source.y;
          return `M ${x1} ${y1} C ${x1 - 40} ${y1 - 60} ${x1 + 40} ${y1 - 60} ${x1} ${y1}`;
        }
        
        // Curved line for bidirectional links or just to look better
        return `M${d.source.x},${d.source.y}A${dr},${dr} 0 0,1 ${d.target.x},${d.target.y}`;
      });

      linkLabel.attr('transform', (d: any) => {
        if (d.source.id === d.target.id) {
          return `translate(${d.source.x}, ${d.source.y - 65})`;
        }
        const x = (d.source.x + d.target.x) / 2;
        const y = (d.source.y + d.target.y) / 2;
        
        // Offset label slightly from the curve
        const dx = d.target.x - d.source.x;
        const dy = d.target.y - d.source.y;
        const dr = Math.sqrt(dx * dx + dy * dy);
        const offsetX = -dy / dr * 20;
        const offsetY = dx / dr * 20;
        
        return `translate(${x + offsetX}, ${y + offsetY})`;
      });

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fyle = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

  }, [data, isDark]);

  return (
    <div className={`w-full h-[500px] rounded-xl border-2 overflow-hidden ${isDark ? 'border-gold/20 bg-darkblue/50' : 'border-darkblue/20 bg-white/20'}`}>
      <svg ref={svgRef} width="100%" height="100%" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" />
    </div>
  );
};

export default DFAVisualizer;
