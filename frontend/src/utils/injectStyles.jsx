const injectStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
    body { margin: 0; font-family: 'Inter', sans-serif; background-color: #f4f7f6; }
    
    /* * PERBAIKAN WARNA TEKS INPUT: 
     * Hapus !important agar tidak menimpa warna yang diset spesifik di komponen.
     * Set warna default menjadi gelap, tapi biarkan background transparan
     * agar mengikuti warna background yang di-set di inline-style.
     */
    input, textarea { 
      color: #333333; 
      font-weight: 500;
      background-color: #ffffff; /* Pastikan background bawaannya terang */
    }
    
    input::placeholder, textarea::placeholder { color: #a0aab2; font-weight: 400; }

    .fade-in { animation: fadeIn 0.5s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
    
    .btn-hover { transition: all 0.3s ease; }
    .btn-hover:hover { transform: translateY(-2px); box-shadow: 0 8px 15px rgba(26, 83, 92, 0.2); }
    
    .card-hover { transition: all 0.3s ease; }
    .card-hover:hover { transform: translateY(-5px); box-shadow: 0 15px 30px rgba(0,0,0,0.08); }
    
    .input-focus { transition: all 0.3s ease; }
    .input-focus:focus { 
      border-color: #1a535c !important; 
      box-shadow: 0 0 0 3px rgba(26, 83, 92, 0.15); 
      outline: none; 
      background-color: #ffffff !important; /* Paksa background jadi putih saat diklik */
    }
  `}</style>
);

export default injectStyles;
