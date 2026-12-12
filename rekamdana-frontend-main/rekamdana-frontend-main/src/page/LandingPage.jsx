import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  ArrowUpDown,
  Filter,
  PieChart,
  Users,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Instagram,
  Twitter,
  Linkedin,
  Menu,
  X,
} from "lucide-react";

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail("");
        setSubscribed(false);
      }, 3000);
    }
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-700">
      {/* 1. Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center cursor-pointer group"
          >
            <img
              src={`${process.env.PUBLIC_URL}/logo%20rekamdana.png`}
              alt="Rekamdana"
              className="h-16 sm:h-20 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-600">
            <button
              type="button"
              onClick={() => scrollToSection("fitur")}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Fitur
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("cara-kerja")}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Cara Kerja
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("tentang-kami")}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Tentang Kami
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="text-sm font-semibold text-gray-700 hover:text-blue-600 px-3 py-2 transition-colors cursor-pointer"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-lg shadow-sm hover:shadow transition-all duration-200 cursor-pointer active:scale-95"
            >
              Daftar Sekarang
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-100 px-4 pt-3 pb-6 space-y-3 shadow-lg">
            <button
              type="button"
              onClick={() => scrollToSection("fitur")}
              className="block w-full text-left py-2 text-base font-medium text-gray-700 hover:text-blue-600"
            >
              Fitur
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("cara-kerja")}
              className="block w-full text-left py-2 text-base font-medium text-gray-700 hover:text-blue-600"
            >
              Cara Kerja
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("tentang-kami")}
              className="block w-full text-left py-2 text-base font-medium text-gray-700 hover:text-blue-600"
            >
              Tentang Kami
            </button>
            <div className="pt-4 border-t border-gray-100 flex flex-col space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/login");
                }}
                className="w-full text-center py-2.5 text-base font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/register");
                }}
                className="w-full text-center py-2.5 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Daftar Sekarang
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="pt-16 sm:pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-center">
        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-gray-900 tracking-tight leading-[1.2] mb-5">
          Kelola Keuangan Jadi Lebih <br />
          <span className="text-blue-600">Mudah &amp; Teratur</span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-sm sm:text-base text-gray-500 mb-8 leading-relaxed font-normal">
          Pantau setiap rupiah yang masuk dan keluar. Rekamdana dapat membantu
          anda merapikan anggaran tanpa ribet.
        </p>

        {/* Hero CTA Button */}
        <div>
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="inline-flex items-center justify-center px-7 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-md shadow-blue-500/20 hover:shadow-lg transition-all duration-200 text-sm cursor-pointer active:scale-95"
          >
            Daftar Sekarang
          </button>
        </div>

        {/* Dashboard Mockup Card */}
        <div className="mt-12 sm:mt-16 max-w-4xl mx-auto bg-white rounded-2xl border border-gray-200/90 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] overflow-hidden transition-all duration-300 hover:shadow-[0_25px_70px_-12px_rgba(37,99,235,0.12)]">
          {/* Mockup Header Bar */}
          <div className="bg-gray-50/80 px-4 py-3 border-b border-gray-100 flex items-center">
            {/* 3 Window Dots */}
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400/90 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90 inline-block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90 inline-block"></span>
            </div>

            {/* Address bar pill */}
            <div className="ml-4 bg-white border border-gray-200/80 rounded-md px-3 py-1 flex items-center space-x-1.5 text-[11px] text-gray-500 shadow-2xs font-mono">
              <span className="text-gray-400">🔒</span>
              <span className="text-gray-600">https://rekamdana.id/dashboard</span>
            </div>
          </div>

          {/* Mockup Body Content */}
          <div className="p-4 sm:p-6 bg-white text-left">
            <div className="grid grid-cols-12 gap-4 sm:gap-6">
              {/* Mini Skeleton Sidebar */}
              <div className="hidden sm:block sm:col-span-3 border-r border-gray-100 pr-4 space-y-3 pt-1">
                <div className="h-4 bg-blue-100/70 rounded-md w-3/4"></div>
                <div className="h-3 bg-gray-100 rounded-md w-4/5"></div>
                <div className="h-3 bg-gray-100 rounded-md w-2/3"></div>
                <div className="h-3 bg-gray-100 rounded-md w-5/6"></div>
                <div className="h-3 bg-gray-100 rounded-md w-1/2"></div>
                <div className="pt-8 space-y-2">
                  <div className="h-3 bg-gray-100 rounded-md w-3/4"></div>
                  <div className="h-3 bg-gray-100 rounded-md w-2/3"></div>
                </div>
              </div>

              {/* Main Content Area in Mockup */}
              <div className="col-span-12 sm:col-span-9 space-y-5">
                {/* 3 Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {/* Card 1: Total Saldo */}
                  <div className="bg-blue-600 text-white p-4 rounded-xl shadow-xs flex flex-col justify-between relative overflow-hidden">
                    <div className="text-[11px] font-medium text-blue-100 uppercase tracking-wider">
                      Total Saldo
                    </div>
                    <div className="text-lg sm:text-xl font-bold tracking-tight mt-2">
                      Rp 2.450.000
                    </div>
                    <div className="absolute -right-3 -bottom-3 w-14 h-14 bg-white/10 rounded-full blur-xs pointer-events-none"></div>
                  </div>

                  {/* Card 2: Pemasukan */}
                  <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                        Pemasukan
                      </span>
                      <span className="p-1 rounded-full bg-emerald-50 text-emerald-600">
                        <TrendingUp className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight mt-2">
                      Rp 3.500.000
                    </div>
                  </div>

                  {/* Card 3: Pengeluaran */}
                  <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                        Pengeluaran
                      </span>
                      <span className="p-1 rounded-full bg-rose-50 text-rose-600">
                        <TrendingDown className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight mt-2">
                      Rp 1.050.000
                    </div>
                  </div>
                </div>

                {/* Lower Row: Pie Chart & Recent Transactions */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  {/* Pie Chart Card (5 cols) */}
                  <div className="sm:col-span-5 bg-white border border-gray-100 p-4 rounded-xl shadow-xs flex items-center justify-center min-h-[160px]">
                    {/* Centered Solid Pie Chart */}
                    <svg
                      viewBox="0 0 100 100"
                      className="w-28 h-28 transform -rotate-45"
                    >
                      {/* Slice 1: Blue */}
                      <path
                        d="M 50 50 L 90 50 A 40 40 0 0 1 50 90 Z"
                        fill="#2563EB"
                      />
                      {/* Slice 2: Green */}
                      <path
                        d="M 50 50 L 50 90 A 40 40 0 0 1 10 50 Z"
                        fill="#10B981"
                      />
                      {/* Slice 3: Red */}
                      <path
                        d="M 50 50 L 10 50 A 40 40 0 0 1 30 15.36 Z"
                        fill="#EF4444"
                      />
                      {/* Slice 4: Amber/Orange */}
                      <path
                        d="M 50 50 L 30 15.36 A 40 40 0 0 1 70 15.36 Z"
                        fill="#F59E0B"
                      />
                      {/* Slice 5: Sky Blue */}
                      <path
                        d="M 50 50 L 70 15.36 A 40 40 0 0 1 90 50 Z"
                        fill="#38BDF8"
                      />
                    </svg>
                  </div>

                  {/* Recent Transactions Card (7 cols) */}
                  <div className="sm:col-span-7 bg-white border border-gray-100 p-4 rounded-xl shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-gray-50 mb-3">
                        <span className="text-xs font-semibold text-gray-800">
                          Transaksi Terbaru
                        </span>
                        <span className="text-[11px] text-blue-500 font-normal">
                          Lihat Semua
                        </span>
                      </div>

                      {/* Clean skeleton rows matching screenshot */}
                      <div className="space-y-3 pt-1">
                        <div className="h-2.5 bg-gray-100/90 rounded-sm w-full"></div>
                        <div className="h-2.5 bg-gray-100/90 rounded-sm w-full"></div>
                        <div className="h-2.5 bg-gray-100/90 rounded-sm w-full"></div>
                        <div className="h-2.5 bg-gray-100/90 rounded-sm w-4/5"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Trust Strip / Features Ticker */}
        <div className="mt-14 max-w-4xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-xs sm:text-sm text-gray-500 font-medium">
          <div className="hover:text-gray-800 transition-colors">
            Keamanan Data Terjamin
          </div>
          <div className="hover:text-gray-800 transition-colors">
            Mudah Digunakan
          </div>
          <div className="hover:text-gray-800 transition-colors">
            Sinkronisasi Cloud
          </div>
          <div className="hover:text-gray-800 transition-colors">
            Laporan Instan
          </div>
        </div>
      </section>

      {/* 4. Fitur Unggulan Section */}
      <section id="fitur" className="py-20 sm:py-24 bg-gray-50/70 border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-2">
              FITUR UNGGULAN
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Segala yang Anda Butuhkan untuk Mengelola Dana
            </h2>
          </div>

          {/* Features 3x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Card 1: Dashboard Keuangan */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Dashboard Keuangan
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Pantau saldo, pemasukan, dan pengeluaran dalam satu tampilan
                ringkas dan modern.
              </p>
            </div>

            {/* Card 2: Pencatatan Transaksi */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
                <ArrowUpDown className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Pencatatan Transaksi
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Catat setiap pengeluaran dan pemasukan dengan kategori yang rapi
                untuk audit pribadi.
              </p>
            </div>

            {/* Card 3: Riwayat & Filter */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5">
                <Filter className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Riwayat &amp; Filter
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Cari kembali transaksi lama dengan fitur filter yang cerdas
                berdasarkan tanggal dan kategori.
              </p>
            </div>

            {/* Card 4: Statistik & Grafik */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
                <PieChart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Statistik &amp; Grafik
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Visualisasikan alokasi dana Anda dengan grafik yang interaktif
                dan mudah dipahami.
              </p>
            </div>

            {/* Card 5: Tabungan Bersama */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Tabungan Bersama
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Fitur kolaborasi untuk menabung bersama pasangan atau teman dalam
                satu tujuan finansial.
              </p>
            </div>

            {/* Card 6: Keamanan Maksimal */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Keamanan Maksimal
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Data Anda dienkripsi dan disimpan dengan standar keamanan
                perbankan internasional.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Cara Kerja (3 Langkah) Section */}
      <section id="cara-kerja" className="py-20 sm:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Mulai Atur Keuangan dalam 3 Langkah
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 text-center">
            {/* Step 1 */}
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center mb-5 shadow-lg shadow-blue-500/25">
                1
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Daftar Akun
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-xs">
                Buat akun gratis hanya dalam 30 detik. Tanpa biaya admin atau
                kartu kredit.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center mb-5 shadow-lg shadow-blue-500/25">
                2
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Catat Transaksi
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-xs">
                Masukkan setiap pengeluaran jajan atau pemasukan gaji dengan
                antarmuka yang simpel.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center mb-5 shadow-lg shadow-blue-500/25">
                3
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Pantau Keuangan
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-xs">
                Analisis grafik bulanan Anda dan pastikan saldo tetap aman
                hingga akhir bulan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CTA Banner */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-600 to-blue-500 rounded-3xl p-8 sm:p-14 text-center shadow-xl shadow-blue-500/10">
          {/* Subtle Abstract Wave / Circles */}
          <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-blue-400/25 blur-2xl pointer-events-none"></div>
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-sky-300/25 blur-2xl pointer-events-none"></div>
          <div className="absolute right-12 bottom-0 w-44 h-44 rounded-full bg-white/10 pointer-events-none"></div>

          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3 tracking-tight">
              Siap untuk Merapikan Keuanganmu?
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 mb-8 leading-relaxed font-normal">
              Bergabunglah dengan ribuan pengguna lainnya yang telah sukses
              mengontrol pengeluaran mereka.
            </p>

            <div>
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="inline-block bg-white text-blue-600 font-semibold px-8 py-3.5 rounded-xl shadow-sm hover:bg-gray-50 hover:shadow-md transition-all duration-200 text-sm cursor-pointer active:scale-95"
              >
                Daftar Sekarang - Gratis!
              </button>
            </div>

            <p className="text-[11px] text-blue-200 mt-4">
              Tidak memerlukan kartu kredit. Batal kapan saja.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer id="tentang-kami" className="bg-white border-t border-gray-100 pt-16 pb-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-12">
            {/* Col 1: Brand & Info (5 cols) */}
            <div className="md:col-span-4 space-y-4">
              <div
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="cursor-pointer inline-block"
              >
                <img
                  src={`${process.env.PUBLIC_URL}/logo%20rekamdana.png`}
                  alt="Rekamdana"
                  className="h-12 sm:h-14 w-auto object-contain"
                />
              </div>
              <p className="text-xs text-gray-500 leading-relaxed max-w-sm">
                Solusi pencatatan keuangan modern untuk masa depan finansial yang
                lebih baik.
              </p>
              <div className="flex items-center space-x-3 text-gray-400 pt-2">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:text-blue-600 hover:border-blue-600 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:text-blue-600 hover:border-blue-600 transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:text-blue-600 hover:border-blue-600 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Col 2: Navigasi (2 cols) */}
            <div className="md:col-span-2">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">
                Navigasi
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-500">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("fitur")}
                    className="hover:text-blue-600 transition-colors"
                  >
                    Fitur Utama
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("cara-kerja")}
                    className="hover:text-blue-600 transition-colors"
                  >
                    Cara Kerja
                  </button>
                </li>
                <li>
                  <span className="hover:text-blue-600 transition-colors cursor-pointer">
                    Pricing
                  </span>
                </li>
                <li>
                  <span className="hover:text-blue-600 transition-colors cursor-pointer">
                    Testimonial
                  </span>
                </li>
              </ul>
            </div>

            {/* Col 3: Bantuan (2 cols) */}
            <div className="md:col-span-2">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">
                Bantuan
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-500">
                <li>
                  <span className="hover:text-blue-600 transition-colors cursor-pointer">
                    FAQ
                  </span>
                </li>
                <li>
                  <span className="hover:text-blue-600 transition-colors cursor-pointer">
                    Pusat Bantuan
                  </span>
                </li>
                <li>
                  <span className="hover:text-blue-600 transition-colors cursor-pointer">
                    Kebijakan Privasi
                  </span>
                </li>
                <li>
                  <span className="hover:text-blue-600 transition-colors cursor-pointer">
                    Syarat &amp; Ketentuan
                  </span>
                </li>
              </ul>
            </div>

            {/* Col 4: Langganan Berita (4 cols) */}
            <div className="md:col-span-4">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">
                Langganan Berita
              </h4>
              <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                Dapatkan tips mengelola keuangan setiap minggunya.
              </p>
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Email Anda"
                  required
                  className="bg-gray-50 border border-gray-200 border-r-0 text-xs px-3.5 py-2.5 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-blue-500 w-full text-gray-800 placeholder-gray-400"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-r-lg transition-colors cursor-pointer shrink-0"
                >
                  {subscribed ? "Terkirim!" : "Kirim"}
                </button>
              </form>
            </div>
          </div>

          {/* Bottom Copyright Row */}
          <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 space-y-2 sm:space-y-0">
            <div>&copy; 2026 Rekamdana. All rights reserved.</div>
            <div>Dibuat dengan ❤️ di Indonesia</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
