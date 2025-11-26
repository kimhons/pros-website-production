import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface DimensionScore {
  dimension: string;
  score: number;
  fullMark: number;
}

interface AssessmentRadarChartProps {
  dimensionScores: Record<string, number>;
  title?: string;
  showLegend?: boolean;
  height?: number;
}

const dimensionAbbreviations: Record<string, string> = {
  "Clinical Precision": "Precision",
  "Safety Culture": "Safety",
  "Teamwork": "Teamwork",
  "Stress Management": "Stress Mgmt",
  "Ethical Decision-Making": "Ethics",
  "Continuous Learning": "Learning",
  "Leadership": "Leadership",
  "Technical Problem-Solving": "Tech Skills",
  "Cultural Sensitivity": "Cultural",
  "Organizational Commitment": "Commitment"
};

export default function AssessmentRadarChart({ 
  dimensionScores, 
  title,
  showLegend = true,
  height = 400
}: AssessmentRadarChartProps) {
  // Transform dimension scores into chart data
  const chartData: DimensionScore[] = Object.entries(dimensionScores).map(([dimension, score]) => ({
    dimension: dimensionAbbreviations[dimension] || dimension,
    score: Number(score),
    fullMark: 5
  }));

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-navy">{data.dimension}</p>
          <p className="text-sm text-gray-600">
            Score: <span className="font-bold text-primary">{data.score.toFixed(2)}</span> / {data.fullMark}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-lg font-semibold text-navy mb-4 text-center">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RadarChart data={chartData}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis 
            dataKey="dimension" 
            tick={{ fill: '#6b7280', fontSize: 12 }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 5]} 
            tick={{ fill: '#6b7280', fontSize: 11 }}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#2563eb"
            fill="#3b82f6"
            fillOpacity={0.6}
          />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend />}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
