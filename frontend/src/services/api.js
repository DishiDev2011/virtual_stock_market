import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api'
});

// Automatically attach JWT token to every request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Auth
export const registerUser       = (data) => API.post('/auth/register', data);
export const loginUser          = (data) => API.post('/auth/login', data);
export const getMe              = ()     => API.get('/auth/me');

// Stocks
export const getAllStocks        = ()     => API.get('/stocks');
export const searchStocks       = (q)    => API.get(`/stocks/search?q=${q}`);
export const buyStock           = (data) => API.post('/stocks/buy', data);
export const sellStock          = (data) => API.post('/stocks/sell', data);

// Portfolio & Transactions
export const getPortfolio       = ()     => API.get('/portfolio');
export const getTransactions    = ()     => API.get('/transactions');

// Watchlist
export const getWatchlist       = ()     => API.get('/watchlist');
export const addToWatchlist     = (data) => API.post('/watchlist/add', data);
export const removeFromWatchlist= (data) => API.delete('/watchlist/remove', { data });