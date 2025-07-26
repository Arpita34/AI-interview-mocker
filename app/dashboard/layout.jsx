import React from 'react'
import  Header from './_components/Header.jsx'
export default function DashboardLayout({ children }) {
  return (
    <div>
      <Header />
      <div className='mx-5 md:mx-20 lg-mx:360'>
       {children}
      </div>
      
    </div>
  );
}
