'use client';

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, useTransform, useMotionValue } from "framer-motion";
import {
  FiUsers,
  FiFilm,
  FiTag,
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiBarChart,
} from "react-icons/fi";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Stats {
  totalUsers: number;
  activeMovies: number;
  totalRevenue: number;
  bookingsToday: number;
  totalBookings: number;
  activeUsers: number;
  totalMovies: number;
}

interface Stat {
  title: string;
  value: number;
  change: number;
  icon: React.ReactNode;
  trendType: 'up' | 'down' | 'neutral';
}

// Add a new component for the animated stat card
const AnimatedStatCard = ({ stat, index }: { stat: Stat; index: number }) => {
  const iconVariants = {
    initial: { scale: 0.8, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    hover: { rotate: 360, scale: 1.2 },
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{}}
      transition={{ duration: 0 }}
      whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(239, 68, 68, 0.4)" }}
      className="bg-[#121218] border border-gray-800/50 rounded-xl p-8 shadow-2xl relative overflow-hidden group cursor-pointer transform-gpu"
    >
      {/* Aurora Glow Effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"
        style={{ filter: "blur(20px)", backgroundBlendMode: "overlay" }}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
      {/* Digital Noise Overlay */}
      <div className="absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ backgroundImage: "url(\'data:image/svg+xml,%3Csvg width=\'6\' height=\'6\' viewBox=\'0 0 6 6\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%239C1C1C\' fill-opacity=\'0.4\' fill-rule=\'evenodd\'%3E%3Cpath d=\'M950 0h-50v1000h-50v-1000h-50v1000h-50v-1000h-50v1000h-50v-1000h-50v1000h-50v-1000h-50v1000h-50V0H0v1000h-50V0H0zM0 0h-50v1000h-50v-1000h-50v1000h-50v-1000h-50v1000h-50v-1000h-50v1000h-50v-1000h-50v1000h-50V0H0v1000h-50V0H0z\' fill=\'%2357534E\'/\%3E%3C/g\%3E%3C/svg\'%3E)", backgroundSize: "contain", backgroundRepeat: "repeat" }}
      ></div>

      <div className="relative z-20">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-200 group-hover:text-white transition-colors duration-300">{stat.title}</h3>
          <motion.div
            className="text-4xl p-3 rounded-full bg-red-500/10 text-red-400 group-hover:bg-red-400/20 transition-all duration-300"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            whileHover="hover"
          >
            {stat.icon}
          </motion.div>
        </div>
        <p className="text-5xl font-extrabold text-white mb-3">
          {stat.title === "Total Revenue" ? `₱${stat.value}` : stat.value.toLocaleString()}
        </p>
        <div className="flex items-center space-x-3 text-sm">
          {stat.trendType === 'up' && <FiTrendingUp className="text-green-500 text-lg" />}
          {stat.trendType === 'down' && <FiTrendingDown className="text-red-500 text-lg" />}
          {stat.trendType === 'neutral' && <span className="text-gray-500 text-lg">-</span>}
          <span
            className={`font-medium ${stat.trendType === 'up' ? 'text-green-400' : stat.trendType === 'down' ? 'text-red-400' : 'text-gray-400'}`}
          >
            {stat.change}% this month
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // State for chart data
  const [revenueChartData, setRevenueChartData] = useState({
    labels: [],
    datasets: [
      {
        label: 'Revenue',
        data: [],
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  });

  const [bookingsChartData, setBookingsChartData] = useState({
    labels: [],
    datasets: [
      {
        label: 'Bookings',
        data: [],
        backgroundColor: 'rgba(236, 72, 153, 0.8)',
      },
    ],
  });

  const [movieDistributionChartData, setMovieDistributionChartData] = useState({
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          'rgba(239, 68, 68, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderWidth: 0,
      },
    ],
  });

  async function fetchAll() {
    if (status === "loading") return;

    if (!session?.user || session.user.role !== 'ADMIN') {
      router.push('/unauthorized');
      return;
    }
    try {
      const [statsRes] = await Promise.all([
        fetch('/api/admin/stats'),
      ]);

      const statsData = await statsRes.json();

      setStats(statsData);

    } catch (error) {
      console.error("Failed to fetch data:", error);
      toast.error("Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, [session, status]);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const res = await fetch("/api/admin/chart-data");
        const data = await res.json();

        // Update revenue chart data
        setRevenueChartData({
          labels: data.revenue.labels,
          datasets: [
            {
              label: 'Revenue',
              data: data.revenue.data,
              borderColor: 'rgb(99, 102, 241)',
              backgroundColor: 'rgba(99, 102, 241, 0.1)',
              fill: true,
              tension: 0.4,
            },
          ],
        });

        // Update bookings chart data
        setBookingsChartData({
          labels: data.bookings.labels,
          datasets: [
            {
              label: 'Bookings',
              data: data.bookings.data,
              backgroundColor: 'rgba(236, 72, 153, 0.8)',
            },
          ],
        });

        // Update movie distribution chart data
        setMovieDistributionChartData({
          labels: data.movieDistribution.labels,
          datasets: [
            {
              data: data.movieDistribution.data,
              backgroundColor: [
                'rgba(239, 68, 68, 0.8)',
                'rgba(59, 130, 246, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(139, 92, 246, 0.8)',
              ],
              borderWidth: 0,
            },
          ],
        });
      } catch (error) {
        console.error("Error fetching chart data:", error);
      }
    };

    fetchChartData();
  }, []);

  // Stats data for the grid
  const statIcons = {
    totalBookings: <FiTag size={24} className="text-fuchsia-400" />,
    totalRevenue: <FiBarChart size={24} className="text-green-400" />,
    activeUsers: <FiUsers size={24} className="text-cyan-400" />,
    totalMovies: <FiFilm size={24} className="text-orange-400" />,
  };

  const statTitles = {
    totalBookings: "Total Bookings",
    totalRevenue: "Total Revenue",
    activeUsers: "Active Users",
    totalMovies: "Total Movies",
  };

  const statTrends = {
    totalBookings: { value: 5, type: 'up' }, // Example: 5% increase
    totalRevenue: { value: 8, type: 'up' },
    activeUsers: { value: 3, type: 'up' },
    totalMovies: { value: 0, type: 'neutral' },
  } as const;


  const statsCards = stats ? [
    {
      title: statTitles.totalBookings,
      value: stats.totalBookings,
      change: statTrends.totalBookings.value,
      icon: statIcons.totalBookings,
      trendType: statTrends.totalBookings.type,
    },
    {
      title: statTitles.totalRevenue,
      value: stats.totalRevenue,
      change: statTrends.totalRevenue.value,
      icon: statIcons.totalRevenue,
      trendType: statTrends.totalRevenue.type,
    },
    {
      title: statTitles.activeUsers,
      value: stats.activeUsers,
      change: statTrends.activeUsers.value,
      icon: statIcons.activeUsers,
      trendType: statTrends.activeUsers.type,
    },
    {
      title: statTitles.totalMovies,
      value: stats.totalMovies,
      change: statTrends.totalMovies.value,
      icon: statIcons.totalMovies,
      trendType: statTrends.totalMovies.type,
    },
  ] : [];

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(context.parsed.y);
            }
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(128, 128, 128, 0.1)',
        },
        ticks: {
          color: '#ccc',
        },
      },
      y: {
        grid: {
          color: 'rgba(128, 128, 128, 0.1)',
        },
        ticks: {
          color: '#ccc',
        },
      },
    },
  };

  const doughnutChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#ccc',
        },
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            const label = context.label || '';
            const value = context.raw;
            const total = context.dataset.data.reduce((acc: number, curr: number) => acc + curr, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${percentage}%`;
          },
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
            Dashboard
          </h1>
          <p className="text-gray-400 text-lg">Overview of your cinema's performance</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <AnimatedStatCard key={stat.title} stat={stat} index={index} />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-[#121218] border border-gray-800/50 rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-white mb-4">Revenue Over Time</h2>
          <div className="h-80">
            <Line data={revenueChartData} options={chartOptions} />
          </div>
        </div>

        {/* Bookings Chart */}
        <div className="bg-[#121218] border border-gray-800/50 rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-white mb-4">Bookings Per Day</h2>
          <div className="h-80">
            <Bar data={bookingsChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Movie Distribution Chart */}
      <div className="bg-[#121218] border border-gray-800/50 rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-4">Movie Distribution by Genre</h2>
        <div className="h-96 flex items-center justify-center">
          <div className="w-full max-w-lg">
            <Doughnut data={movieDistributionChartData} options={doughnutChartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
} 