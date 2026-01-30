import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import MainCard from 'components/MainCard';
import { useAuth } from 'contexts/AuthContext';
import EyeOutlined from '@ant-design/icons/EyeOutlined';

export default function TransactionsPage() {
  const { api } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [limit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [userIdFilter, setUserIdFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const params = { limit, offset };
      if (userIdFilter.trim()) params.user_id = userIdFilter.trim();
      const res = await api.get('/api/v1/admin/transactions', { params });
      if (res.data?.success && res.data?.data) {
        setTransactions(res.data.data.transactions || []);
        setTotal(res.data.data.total ?? 0);
      }
    } catch (e) {
      console.error('Load transactions error:', e);
      setTransactions([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [offset, userIdFilter]);

  const filtered =
    statusFilter === 'all'
      ? transactions
      : transactions.filter((t) => (t.status || '').toLowerCase() === statusFilter.toLowerCase());

  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'success') return 'success';
    if (s === 'pending' || s === 'processing') return 'warning';
    if (s === 'failed') return 'error';
    return 'default';
  };

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Typography variant="h5">Transactions</Typography>
      </Grid>
      <Grid size={12}>
        <MainCard content={false}>
          <Box sx={{ p: 2 }}>
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
              <TextField
                size="small"
                label="User ID"
                placeholder="Filter by user ID"
                value={userIdFilter}
                onChange={(e) => setUserIdFilter(e.target.value)}
                sx={{ minWidth: 120 }}
              />
              <TextField
                select
                size="small"
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="processing">Processing</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
              </TextField>
              <Button variant="outlined" onClick={() => loadTransactions()}>
                Refresh
              </Button>
            </Stack>
          </Box>
        </MainCard>
      </Grid>
      <Grid size={12}>
        <MainCard title={`Transactions (${total} total, showing ${filtered.length})`} content={false}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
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
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filtered.map((tx) => (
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
                        <TableCell align="center">
                          <Button
                            size="small"
                            startIcon={<EyeOutlined />}
                            onClick={() => setSelectedTx(tx)}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {filtered.length === 0 && !loading && (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">No transactions found</Typography>
                </Box>
              )}
              {totalPages > 1 && (
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Page {currentPage} of {totalPages} ({total} total)
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      disabled={offset === 0}
                      onClick={() => setOffset((o) => Math.max(0, o - limit))}
                    >
                      Previous
                    </Button>
                    <Button
                      size="small"
                      disabled={offset + limit >= total}
                      onClick={() => setOffset((o) => o + limit)}
                    >
                      Next
                    </Button>
                  </Stack>
                </Stack>
              )}
            </>
          )}
        </MainCard>
      </Grid>

      <Dialog open={!!selectedTx} onClose={() => setSelectedTx(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Transaction Details</DialogTitle>
        <DialogContent dividers>
          {selectedTx && (
            <Stack spacing={1.5} sx={{ pt: 1 }}>
              <Typography variant="body2"><strong>ID:</strong> {selectedTx.id}</Typography>
              <Typography variant="body2"><strong>User ID:</strong> {selectedTx.user_id}</Typography>
              <Typography variant="body2"><strong>Action:</strong> {selectedTx.action || '—'}</Typography>
              <Typography variant="body2"><strong>Amount:</strong> {selectedTx.amount?.toLocaleString() ?? '—'} {selectedTx.currency || ''}</Typography>
              <Typography variant="body2"><strong>Phone:</strong> {selectedTx.phone || '—'}</Typography>
              <Typography variant="body2"><strong>Status:</strong> {selectedTx.status || '—'}</Typography>
              <Typography variant="body2"><strong>External ID:</strong> {selectedTx.external_id || '—'}</Typography>
              <Typography variant="body2"><strong>Created:</strong> {selectedTx.created_at ? format(new Date(selectedTx.created_at), 'PPpp') : '—'}</Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedTx(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
