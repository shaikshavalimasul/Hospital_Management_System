import { useEffect, useState } from 'react';
import api from '../api/axios';
import DoctorCard from '../components/DoctorCard';
import { Search, Filter, X } from 'lucide-react';
import './Doctors.css';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TYPES = ['Full-time', 'Visiting', 'On-call'];

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSpec, setFilterSpec] = useState('');
  const [filterDay, setFilterDay] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    api.get('/doctors/specializations/list').then(r => setSpecializations(r.data.specializations));
    fetchDoctors();
  }, []);

  const fetchDoctors = (params = {}) => {
    setLoading(true);
    api.get('/doctors/', { params }).then(r => setDoctors(r.data)).finally(() => setLoading(false));
  };

  const applyFilters = () => {
    const params = {};
    if (filterSpec) params.specialization = filterSpec;
    if (filterDay) params.day = filterDay;
    if (filterType) params.doctor_type = filterType;
    fetchDoctors(params);
  };

  const clearFilters = () => {
    setFilterSpec(''); setFilterDay(''); setFilterType(''); setSearch('');
    fetchDoctors();
  };

  const filtered = doctors.filter(d =>
    !search || d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization.toLowerCase().includes(search.toLowerCase())
  );

  const hasFilters = filterSpec || filterDay || filterType || search;

  return (
    <div className="doctors-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Our Doctors</h1>
          <p className="page-subtitle">Find and book appointments with our expert medical professionals</p>
        </div>

        <div className="doctors-filters card">
          <div className="filter-row">
            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input
                className="form-input search-input"
                placeholder="Search by name or specialization..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select className="form-input" value={filterSpec} onChange={e => setFilterSpec(e.target.value)}>
              <option value="">All Specializations</option>
              {specializations.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="form-input" value={filterDay} onChange={e => setFilterDay(e.target.value)}>
              <option value="">Any Day</option>
              {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="form-input" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <button className="btn btn-primary" onClick={applyFilters}><Filter size={16} />Filter</button>
            {hasFilters && (
              <button className="btn btn-secondary" onClick={clearFilters}><X size={16} />Clear</button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state card">
            <p>No doctors found matching your criteria.</p>
            <button className="btn btn-secondary" onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <>
            <p className="results-count">{filtered.length} doctor{filtered.length !== 1 ? 's' : ''} found</p>
            <div className="doctors-grid">
              {filtered.map(d => <DoctorCard key={d.id} doctor={d} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
