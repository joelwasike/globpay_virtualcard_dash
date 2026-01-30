import { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import MainCard from 'components/MainCard';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import { useAuth } from 'contexts/AuthContext';
import { format } from 'date-fns';
import UserOutlined from '@ant-design/icons/UserOutlined';
import ShoppingOutlined from '@ant-design/icons/ShoppingOutlined';
import CreditCardOutlined from '@ant-design/icons/CreditCardOutlined';

export default function DashboardDefault() {
  const { api } = useAuth();
  const [stats, setStats] = useState({ users: 0, transactions: 0, cards: 0 });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [statsRes, txRes] = await Promise.all([
          api.get('/api/v1/admin/stats', { signal: controller.signal }),
          api.get('/api/v1/admin/transactions', { params: { limit: 10, offset: 0 }, signal: controller.signal })
        ]);
        if (cancelled) return;
        if (statsRes.data?.success && statsRes.data?.data) {
          setStats(statsRes.data.data);
        }
        if (txRes.data?.success && txRes.data?.data?.transactions) {
          setRecentTransactions(txRes.data.data.transactions);
        }
      } catch (e) {
        if (cancelled) return;
        console.error('Dashboard load error:', e);
        setError(e.response?.data?.message || e.message || (e.name === 'AbortError' ? 'Request timed out' : 'Failed to load dashboard'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [api]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '400px', gap: 2 }}>
        <Typography color="error">{error}</Typography>
        <Typography variant="body2" color="text.secondary">
          Check that the API ({import.meta.env.VITE_API_URL || 'https://vc.globpay.ai'}) is reachable and your token is valid.
        </Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>Retry</Button>
      </Box>
    );
  }

  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'success') return 'success';
    if (s === 'pending' || s === 'processing') return 'warning';
    if (s === 'failed') return 'error';
    return 'default';
  };

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Typography variant="h5">Dashboard</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Total Users"
          count={stats.users?.toLocaleString() ?? '0'}
          extra="App users"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Total Transactions"
          count={stats.transactions?.toLocaleString() ?? '0'}
          extra="Recorded"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <AnalyticEcommerce
          title="Virtual Cards"
          count={stats.cards?.toLocaleString() ?? '0'}
          extra="Issued"
        />
      </Grid>
      <Grid size={12}>
        <MainCard title="Recent Transactions" content={false}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>User ID</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Currency</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography color="text.secondary">No recent transactions</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  recentTransactions.map((tx) => (
                    <TableRow key={tx.id} hover>
                      <TableCell>{tx.id}</TableCell>
                      <TableCell>{tx.user_id}</TableCell>
                      <TableCell>{tx.action || '—'}</TableCell>
                      <TableCell align="right">{tx.amount?.toLocaleString() ?? '—'}</TableCell>
                      <TableCell>{tx.currency || '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={tx.status || '—'}
                          color={getStatusColor(tx.status)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        {tx.created_at ? format(new Date(tx.created_at), 'MMM d, yyyy HH:mm') : '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </MainCard>
      </Grid>
    </Grid>
  );
}
