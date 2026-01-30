import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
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
import Grid from '@mui/material/Grid';
import MainCard from 'components/MainCard';
import { useAuth } from 'contexts/AuthContext';
import DollarOutlined from '@ant-design/icons/DollarOutlined';

export default function CardsPage() {
  const { api } = useAuth();
  const [cards, setCards] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [limit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [userIdFilter, setUserIdFilter] = useState('');
  const [balanceCard, setBalanceCard] = useState(null);
  const [balanceData, setBalanceData] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  const loadCards = async () => {
    try {
      setLoading(true);
      const params = { limit, offset };
      if (userIdFilter.trim()) params.user_id = userIdFilter.trim();
      const res = await api.get('/api/v1/admin/cards', { params });
      if (res.data?.success && res.data?.data) {
        setCards(res.data.data.cards || []);
        setTotal(res.data.data.total ?? 0);
      }
    } catch (e) {
      console.error('Load cards error:', e);
      setCards([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCards();
  }, [offset, userIdFilter]);

  const fetchBalance = async (cardId) => {
    setBalanceCard(cardId);
    setBalanceData(null);
    setBalanceLoading(true);
    try {
      const res = await api.get(`/api/v1/admin/cards/${cardId}/balance`);
      if (res.data?.availableBalance) {
        setBalanceData(res.data);
      } else {
        setBalanceData(res.data);
      }
    } catch (e) {
      setBalanceData({ error: e.response?.data?.message || e.message || 'Failed to load balance' });
    } finally {
      setBalanceLoading(false);
    }
  };

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid size={12}>
        <Typography variant="h5">Cards</Typography>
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
              <Button variant="outlined" onClick={() => loadCards()}>Refresh</Button>
            </Stack>
          </Box>
        </MainCard>
      </Grid>
      <Grid size={12}>
        <MainCard title={`Virtual Cards (${total} total)`} content={false}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}><Typography>Loading...</Typography></Box>
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>User ID</TableCell>
                      <TableCell>Card ID</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cards.map((c) => (
                      <TableRow key={c.id} hover>
                        <TableCell>{c.id}</TableCell>
                        <TableCell>{c.user_id}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace' }}>{c.card_id}</TableCell>
                        <TableCell align="center">
                          <Button
                            size="small"
                            startIcon={<DollarOutlined />}
                            onClick={() => fetchBalance(c.card_id)}
                          >
                            Balance
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {cards.length === 0 && (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">No cards found</Typography>
                </Box>
              )}
              {totalPages > 1 && (
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2 }}>
                  <Typography variant="body2">Page {currentPage} of {totalPages}</Typography>
                  <Stack direction="row" spacing={1}>
                    <Button size="small" disabled={offset === 0} onClick={() => setOffset((o) => Math.max(0, o - limit))}>Previous</Button>
                    <Button size="small" disabled={offset + limit >= total} onClick={() => setOffset((o) => o + limit)}>Next</Button>
                  </Stack>
                </Stack>
              )}
            </>
          )}
        </MainCard>
      </Grid>

      <Dialog open={!!balanceCard} onClose={() => { setBalanceCard(null); setBalanceData(null); }} maxWidth="xs" fullWidth>
        <DialogTitle>Card Balance {balanceCard}</DialogTitle>
        <DialogContent>
          {balanceLoading ? (
            <Typography>Loading...</Typography>
          ) : balanceData?.error ? (
            <Typography color="error">{balanceData.error}</Typography>
          ) : balanceData?.availableBalance ? (
            <Typography variant="h6">
              {balanceData.availableBalance.currency} {balanceData.availableBalance.value}
            </Typography>
          ) : balanceData ? (
            <Typography variant="body2">{JSON.stringify(balanceData)}</Typography>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setBalanceCard(null); setBalanceData(null); }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
