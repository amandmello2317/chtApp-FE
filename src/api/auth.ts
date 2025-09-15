import axios from 'axios';

export const login = (email: string) => 
  axios.post(`${process.env.NEXT_PUBLIC_USER_SERVICE_URL}/api/v1/login`, { 
    email
  });