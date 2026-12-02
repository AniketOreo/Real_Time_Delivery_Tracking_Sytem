import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Icon from '../../components/Icon';

const ROLE_FILTERS = ['all', 'customer', 'agent', 'admin'];

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('all');

  function load() {
    api.get('/users').then((res) => setUsers(res.data.users)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function toggleActive(user) {
    await api.patch(`/users/${user._id}/status`, { isActive: !user.isActive });
    load();
  }

  const count = (r) => (r === 'all' ? users.length : users.filter((u) => u.role === r).length);
  const shown = role === 'all' ? users : users.filter((u) => u.role === role);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Administration</div>
          <h1>Users</h1>
          <p>Customers, delivery agents and admins. Deactivated accounts can't sign in.</p>
        </div>
      </div>

      <div className="panel panel-flush">
        <div className="panel-head">
          <div className="segmented" role="group" aria-label="Filter by role">
            {ROLE_FILTERS.map((r) => (
              <button key={r} aria-pressed={role === r} onClick={() => setRole(r)} style={{ textTransform: 'capitalize' }}>
                {r === 'all' ? 'All' : `${r}s`} <span className="count">{count(r)}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="panel-body stack">{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 40 }} />)}</div>
        ) : shown.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Icon name="users" /></div>
            <h3>No users</h3>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Access</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((u) => (
                  <tr key={u._id} style={{ opacity: u.isActive ? 1 : 0.65 }}>
                    <td>
                      <div className="cell-person">
                        <span className="avatar">{u.name?.[0]?.toUpperCase()}</span>
                        <div>
                          <div style={{ fontWeight: 500 }}>{u.name}</div>
                          <div className="sub">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge neutral plain" style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                    <td>{u.isActive ? <span className="badge ok">Active</span> : <span className="badge off">Deactivated</span>}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : ''}`} onClick={() => toggleActive(u)}>
                        {u.isActive ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
