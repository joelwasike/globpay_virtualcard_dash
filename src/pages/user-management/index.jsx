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
import IconButton from '@mui/material/IconButton';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import MainCard from 'components/MainCard';
import { useAuth } from 'contexts/AuthContext';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import LockOutlined from '@ant-design/icons/LockOutlined';

export default function UserManagementPage() {
  const { api } = useAuth();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [limit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [resetPinUser, setResetPinUser] = useState(null);
  const [changePinByPhoneOpen, setChangePinByPhoneOpen] = useState(false);
  const [form, setForm] = useState({ fname: '', lname: '', email: '', phone: '', pin: '' });
  const [newPin, setNewPin] = useState('');
  const [changePinPhone, setChangePinPhone] = useState('');
  const [changePinNewPin, setChangePinNewPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/v1/admin/users', { params: { limit, offset } });
      if (res.data?.success && res.data?.data) {
        setUsers(res.data.data.users || []);
        setTotal(res.data.data.total ?? 0);
      }
    } catch (e) {
      console.error('Load users error:', e);
      setUsers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [offset]);

  const resetForm = () => {
    setForm({ fname: '', lname: '', email: '', phone: '', pin: '' });
    setNewPin('');
    setChangePinPhone('');
    setChangePinNewPin('');
    setError('');
    setSuccess('');
  };

  const handleAddUser = async () => {
    setError('');
    if (!form.fname || !form.lname || !form.email || !form.pin) {
      setError('First name, last name, email and PIN are required.');
      return;
    }
    try {
      await api.post('/api/v1/admin/users', form);
      setSuccess('User created.');
      setAddOpen(false);
      resetForm();
      loadUsers();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to create user');
    }
  };

  const handleUpdateUser = async () => {
    if (!editUser) return;
    setError('');
    try {
      await api.put(`/api/v1/admin/users/${editUser.id}`, {
        fname: form.fname || editUser.fname,
        lname: form.lname || editUser.lname,
        email: form.email || editUser.email,
        phone: form.phone !== undefined ? form.phone : editUser.phone
      });
      setSuccess('User updated.');
      setEditUser(null);
      resetForm();
      loadUsers();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to update user');
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Delete user ${user.fname} ${user.lname} (${user.email})?`)) return;
    try {
      await api.delete(`/api/v1/admin/users/${user.id}`);
      setSuccess('User deleted.');
      loadUsers();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to delete user');
    }
  };

  const handleResetPin = async () => {
    if (!resetPinUser || !newPin || newPin.length < 4) {
      setError('Enter a new PIN (4–6 digits).');
      return;
    }
    setError('');
    try {
      await api.post(`/api/v1/admin/users/${resetPinUser.id}/reset-pin`, { new_pin: newPin });
      setSuccess('PIN reset.');
      setResetPinUser(null);
      setNewPin('');
      loadUsers();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to reset PIN');
    }
  };

  const handleChangePinByPhone = async () => {
    if (!changePinPhone || !changePinNewPin || changePinNewPin.length < 4) {
      setError('Phone and new PIN (4–6 digits) are required.');
      return;
    }
    setError('');
    try {
      await api.post('/api/v1/admin/users/change-pin-by-phone', {
        phone: changePinPhone,
        new_pin: changePinNewPin
      });
      setSuccess('PIN updated.');
      setChangePinByPhoneOpen(false);
      setChangePinPhone('');
      setChangePinNewPin('');
      loadUsers();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to change PIN');
    }
  };

  const openEdit = (user) => {
    setEditUser(user);
    setForm({
      fname: user.fname || '',
      lname: user.lname || '',
      email: user.email || '',
      phone: user.phone || '',
      pin: ''
    });
    setError('');
  };

  const getInitials = (u) => {
    const a = (u?.fname || '').trim();
    const b = (u?.lname || '').trim();
    if (a && b) return (a[0] + b[0]).toUpperCase();
    if (u?.email) return u.email.slice(0, 2).toUpperCase();
    return 'U';
  };

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5">Users</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => setChangePinByPhoneOpen(true)} startIcon={<LockOutlined />}>
            Change PIN by Phone
          </Button>
          <Button variant="contained" startIcon={<PlusOutlined />} onClick={() => { setAddOpen(true); resetForm(); }}>
            Add User
          </Button>
        </Stack>
      </Stack>

      {success && (
        <Typography color="success.main" sx={{ mb: 1 }}>{success}</Typography>
      )}
      {error && (
        <Typography color="error.main" sx={{ mb: 1 }}>{error}</Typography>
      )}

      <MainCard title={`Users (${total} total)`} content={false}>
        {loading ? (
          <Box sx={{ p: 4, textAlign: 'center' }}><Typography>Loading...</Typography></Box>
        ) : (
          <>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Account #</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>{getInitials(u)}</Avatar>
                          <Typography variant="body2">{u.fname} {u.lname}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>{u.phone || '—'}</TableCell>
                      <TableCell>{u.account_number || '—'}</TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => setViewUser(u)} title="View">
                          <EyeOutlined style={{ fontSize: 16 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => openEdit(u)} title="Edit">
                          <EditOutlined style={{ fontSize: 16 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => setResetPinUser(u)} title="Reset PIN">
                          <LockOutlined style={{ fontSize: 16 }} />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteUser(u)} title="Delete">
                          <DeleteOutlined style={{ fontSize: 16 }} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {users.length === 0 && (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">No users found</Typography>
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

      {/* Add User Dialog */}
      <Dialog open={addOpen} onClose={() => { setAddOpen(false); resetForm(); }} maxWidth="sm" fullWidth>
        <DialogTitle>Add User</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="First name" value={form.fname} onChange={(e) => setForm((f) => ({ ...f, fname: e.target.value }))} required /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Last name" value={form.lname} onChange={(e) => setForm((f) => ({ ...f, lname: e.target.value }))} required /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="PIN (4–6 digits)" type="password" value={form.pin} onChange={(e) => setForm((f) => ({ ...f, pin: e.target.value }))} required /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setAddOpen(false); resetForm(); }}>Cancel</Button>
          <Button variant="contained" onClick={handleAddUser}>Add User</Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={!!editUser} onClose={() => { setEditUser(null); resetForm(); }} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="First name" value={form.fname} onChange={(e) => setForm((f) => ({ ...f, fname: e.target.value }))} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Last name" value={form.lname} onChange={(e) => setForm((f) => ({ ...f, lname: e.target.value }))} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setEditUser(null); resetForm(); }}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateUser}>Update</Button>
        </DialogActions>
      </Dialog>

      {/* View User Dialog */}
      <Dialog open={!!viewUser} onClose={() => setViewUser(null)} maxWidth="sm" fullWidth>
        <DialogTitle>User Details</DialogTitle>
        <DialogContent dividers>
          {viewUser && (
            <ViewUserContent api={api} user={viewUser} onClose={() => setViewUser(null)} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewUser(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Reset PIN Dialog */}
      <Dialog open={!!resetPinUser} onClose={() => { setResetPinUser(null); setNewPin(''); }}>
        <DialogTitle>Reset PIN for {resetPinUser?.fname} {resetPinUser?.lname}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="New PIN (4–6 digits)" type="password" value={newPin} onChange={(e) => setNewPin(e.target.value)} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setResetPinUser(null); setNewPin(''); }}>Cancel</Button>
          <Button variant="contained" onClick={handleResetPin}>Reset PIN</Button>
        </DialogActions>
      </Dialog>

      {/* Change PIN by Phone Dialog */}
      <Dialog open={changePinByPhoneOpen} onClose={() => { setChangePinByPhoneOpen(false); setChangePinPhone(''); setChangePinNewPin(''); }}>
        <DialogTitle>Change PIN by Phone</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField fullWidth label="Phone" value={changePinPhone} onChange={(e) => setChangePinPhone(e.target.value)} />
            <TextField fullWidth label="New PIN (4–6 digits)" type="password" value={changePinNewPin} onChange={(e) => setChangePinNewPin(e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setChangePinByPhoneOpen(false); setChangePinPhone(''); setChangePinNewPin(''); }}>Cancel</Button>
          <Button variant="contained" onClick={handleChangePinByPhone}>Change PIN</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function ViewUserContent({ api, user, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get(`/api/v1/admin/users/${user.id}`);
        if (!cancelled && res.data?.success && res.data?.data) {
          setDetail(res.data.data);
        }
      } catch (e) {
        if (!cancelled) setDetail({ user, cards: [], tx_count: 0 });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [api, user.id]);

  if (loading) return <Typography>Loading...</Typography>;
  const u = detail?.user || user;
  const cards = detail?.cards || [];
  const txCount = detail?.tx_count ?? 0;

  return (
    <Stack spacing={1.5}>
      <Typography variant="body2"><strong>ID:</strong> {u.id}</Typography>
      <Typography variant="body2"><strong>Name:</strong> {u.fname} {u.lname}</Typography>
      <Typography variant="body2"><strong>Email:</strong> {u.email}</Typography>
      <Typography variant="body2"><strong>Phone:</strong> {u.phone || '—'}</Typography>
      <Typography variant="body2"><strong>Account #:</strong> {u.account_number || '—'}</Typography>
      <Typography variant="body2"><strong>Transactions:</strong> {txCount}</Typography>
      <Typography variant="body2"><strong>Cards:</strong> {cards.length}</Typography>
      {cards.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="subtitle2">Card IDs</Typography>
          {cards.map((c) => (
            <Typography key={c.id} variant="body2" sx={{ fontFamily: 'monospace' }}>{c.card_id}</Typography>
          ))}
        </Box>
      )}
    </Stack>
  );
}
