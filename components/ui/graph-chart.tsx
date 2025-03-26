'use client';

import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function BudgetInsightChart({ spent, limit }: { spent: number; limit: number }) {
  const data = {
    labels: ['Spent', 'Remaining'],
    datasets: [
      {
        label: 'Budget',
        data: [spent, limit - spent],
        backgroundColor: ['rgba(75, 192, 192, 0.2)', 'rgba(54, 162, 235, 0.2)'],
        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(54, 162, 235, 1)'],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Amount (₦)',
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `₦${context.raw.toFixed(2)}`,
        },
      },
    },
  };

  return (
    <div style={{ width: '300px', height: '200px', marginTop: '1rem' }}>
      <Bar data={data} options={options} />
    </div>
  );
}