import { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import { LineChart } from '@mui/x-charts/LineChart';
import { BarChart } from '@mui/x-charts/BarChart';
import MainCard from 'components/MainCard';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import { useAuth } from 'contexts/AuthContext';

export default function AnalyticsPage() {
  const { api } = useAuth();
  const theme = useTheme();
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [usersGrowth, setUsersGrowth] = useState([]);
  const [volume, setVolume] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const [usersRes, volumeRes] = await Promise.all([
          api.get('/api/v1/admin/analytics/users-growth', { params: { days } }),
          api.get('/api/v1/admin/analytics/volume', { params: { days } })
        ]);
        if (usersRes.data?.success && usersRes.data?.data?.data) {
          setUsersGrowth(usersRes.data.data.data);
        } else {
          setUsersGrowth([]);
        }
        if (volumeRes.data?.success && volumeRes.data?.data?.data) {
          setVolume(volumeRes.data.data.data);
        } else {
          setVolume([]);
        }
      } catch (e) {
        console.error('Analytics load error:', e);
        setError(e.response?.data?.message || e.message || 'Failed to load analytics');
        setUsersGrowth([]);
        setVolume([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [api, days]);

  const totalNewUsers = usersGrowth.reduce((s, d) => s + (d.count || 0), 0);
  const totalTxCount = volume.reduce((s, d) => s + (d.count || 0), 0);
  const totalAmount = volume.reduce((s, d) => s + (d.total_amount || 0), 0);

  const userGrowthLabels = usersGrowth.map((d) => d.date);
  const userGrowthCounts = usersGrowth.map((d) => d.count || 0);
  const volumeLabels = volume.map((d) => d.date);
  const volumeCounts = volume.map((d) => d.count || 0);
  const volumeAmounts = volume.map((d) => Number((d.total_amount || 0).toFixed(2)));

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap">
          <Typography variant="h5">Analytics</Typography>
          <TextField
            select
            size="small"
            label="Period"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            sx={{ minWidth: 120 }}
          >
            <MenuItem value={7}>Last 7 days</MenuItem>
            <MenuItem value={30}>Last 30 days</MenuItem>
            <MenuItem value={90}>Last 90 days</MenuItem>
          </TextField>
        </Stack>
      </Grid>

      {error && (
        <Grid size={12}>
          <Typography color="error">{error}</Typography>
        </Grid>
      )}

      {/* Summary cards */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="New users (period)"
          count={totalNewUsers.toLocaleString()}
          extra={`Over ${days} days`}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Transactions (period)"
          count={totalTxCount.toLocaleString()}
          extra={`Over ${days} days`}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Total volume (period)"
          count={`$${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          extra={`Over ${days} days`}
        />
      </Grid>

      {/* User growth chart */}
      <Grid size={12}>
        <MainCard title="User growth (new users per day)" content={false}>
          <Box sx={{ width: '100%', height: 340 }}>
            {userGrowthLabels.length === 0 ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
                <Typography color="text.secondary">No user growth data for this period</Typography>
              </Box>
            ) : (
              <LineChart
                xAxis={[{ scaleType: 'point', data: userGrowthLabels }]}
                series={[{ data: userGrowthCounts, label: 'New users' }]}
                height={320}
                margin={{ top: 20, right: 20, bottom: 60, left: 50 }}
                colors={[theme.palette.primary.main]}
              />
            )}
          </Box>
        </MainCard>
      </Grid>

      {/* Transaction volume chart (count per day) */}
      <Grid size={12}>
        <MainCard title="Transactions per day" content={false}>
          <Box sx={{ width: '100%', height: 340 }}>
            {volumeLabels.length === 0 ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
                <Typography color="text.secondary">No transaction data for this period</Typography>
              </Box>
            ) : (
              <BarChart
                xAxis={[{ scaleType: 'band', data: volumeLabels }]}
                series={[{ data: volumeCounts, label: 'Transactions' }]}
                height={320}
                margin={{ top: 20, right: 20, bottom: 60, left: 50 }}
                colors={[theme.palette.info.main]}
              />
            )}
          </Box>
        </MainCard>
      </Grid>

      {/* Money volume chart (total amount per day) */}
      <Grid size={12}>
        <MainCard title="Money volume (total amount per day)" content={false}>
          <Box sx={{ width: '100%', height: 340 }}>
            {volumeLabels.length === 0 ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
                <Typography color="text.secondary">No volume data for this period</Typography>
              </Box>
            ) : (
              <LineChart
                xAxis={[{ scaleType: 'point', data: volumeLabels }]}
                series={[{ data: volumeAmounts, label: 'Amount (USD)' }]}
                height={320}
                margin={{ top: 20, right: 20, bottom: 60, left: 60 }}
                colors={[theme.palette.success.main]}
              />
            )}
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
}
