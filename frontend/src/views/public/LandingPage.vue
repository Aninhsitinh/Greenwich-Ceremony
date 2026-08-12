<template>
  <div class="min-h-screen flex flex-col bg-[#fcfcfc] dark:bg-[#030712] text-gray-900 dark:text-white overflow-x-hidden font-montserrat transition-colors duration-500 selection:bg-blue-500/30">
    
    <!-- ══════════════════ AMBIENT BACKGROUND ══════════════════ -->
    <div class="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <!-- Orbital Glows -->
      <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] bg-blue-500/20 dark:bg-blue-600/20 rounded-full blur-[100px] animate-pulse-slow"></div>
      <div class="absolute bottom-0 right-0 w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-indigo-500/10 dark:bg-purple-600/10 rounded-full blur-[120px]" style="animation-delay: 2s;"></div>
      <!-- Subtle Grid -->
      <div class="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
    </div>

    <!-- ══════════════════ HEADER (FLOATING PILL) ══════════════════ -->
    <header class="fixed inset-x-0 z-50 flex justify-center transition-all duration-500" :class="scrolled ? 'top-2' : 'top-6'">
      <div class="flex items-center justify-between w-[95%] max-w-6xl px-3 py-2.5 bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 rounded-full backdrop-blur-xl shadow-lg dark:shadow-2xl transition-all duration-500" :class="scrolled ? 'bg-white/90 dark:bg-white/10 shadow-xl' : ''">
        
        <!-- Logo -->
        <div class="flex items-center gap-3 group cursor-pointer pl-2">
          <div class="w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-white/10 rounded-full border border-gray-200 dark:border-white/10 group-hover:border-blue-500/50 transition-colors">
            <img loading="lazy" src="@/assets/images/Logo Greenwich Light.webp" alt="UoG" class="w-6 h-6 object-contain dark:hidden" />
            <img loading="lazy" src="@/assets/images/logo Greenwich Dark.webp" alt="UoG" class="w-6 h-6 object-contain hidden dark:block" />
          </div>
          <div class="hidden sm:block">
            <h1 class="text-xs font-black tracking-widest uppercase">{{ $t('landing.header.title') }}</h1>
          </div>
        </div>
        
        <!-- Nav -->
        <nav class="hidden md:flex items-center gap-1">
          <router-link v-for="l in navLinks" :key="l.to" :to="l.to"
            class="px-4 py-2 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-white/10 uppercase tracking-widest">
            {{ l.label }}
          </router-link>
        </nav>
        
        <!-- Actions -->
        <div class="flex items-center gap-2 pr-1">
          <!-- Campus Selector -->
          <select 
            v-model="selectedCampus" 
            @change="handleCampusChange"
            class="hidden sm:block bg-transparent text-xs font-bold uppercase tracking-widest border border-gray-200 dark:border-white/10 rounded-full px-3 py-1.5 focus:outline-none dark:bg-gray-900 cursor-pointer hover:border-blue-500/50 transition-colors"
          >
            <option value="HCM">Hồ Chí Minh</option>
            <option value="HN">Hà Nội</option>
            <option value="DN">Đà Nẵng</option>
            <option value="CT">Cần Thơ</option>
          </select>

          <ThemeSwitcher />
          <LanguageSwitcher />
          <router-link to="/login" class="group relative px-6 py-2.5 bg-gray-900 dark:bg-white rounded-full overflow-hidden flex items-center gap-2 hover:scale-105 transition-transform duration-300 ml-2">
            <div class="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <span class="relative z-10 text-white dark:text-gray-950 group-hover:text-white font-bold uppercase tracking-widest text-[11px]">{{ $t('auth.sign_in') }}</span>
          </router-link>
        </div>
      </div>
    </header>

    <main class="flex-1 relative z-10 flex flex-col items-center">

      <!-- ══════════════════ HERO SECTION (ORBITAL GLOW) ══════════════════ -->
      <section class="relative min-h-[100vh] w-full flex flex-col items-center justify-center px-6 pt-20">
        <div class="text-center relative z-10 w-full max-w-5xl flex flex-col items-center">
          
          <div class="animate-fade-in-up" style="animation-delay: 0.1s;">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 backdrop-blur-md mb-8 shadow-sm">
              <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              <span class="text-xs font-bold uppercase tracking-[0.2em] text-gray-800 dark:text-gray-200">{{ $t('landing.hero.badge') }}</span>
            </div>
          </div>

          <h2 class="text-[12vw] sm:text-7xl md:text-[6.5rem] lg:text-[8rem] font-black tracking-tighter leading-[0.9] mb-8 animate-fade-in-up" style="animation-delay: 0.2s;">
            <span class="text-gray-900 dark:text-white block">{{ $t('landing.hero.title_prefix') }}</span>
            <span class="relative inline-block mt-2">
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400">
                {{ $t('landing.hero.title_span') }}
              </span>
            </span>
          </h2>

          <!-- Dynamic Ceremony Info -->
          <div v-if="ceremonyInfo" class="mb-6 flex flex-col md:flex-row gap-4 justify-center items-center text-sm font-bold animate-fade-in-up" style="animation-delay: 0.25s;">
            <div class="flex items-center gap-2 bg-white/50 dark:bg-white/5 px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 backdrop-blur-md shadow-sm">
              <span class="material-symbols-outlined text-blue-600 dark:text-blue-400">calendar_month</span>
              <span class="text-gray-800 dark:text-gray-200">{{ new Date(ceremonyInfo.ceremonyDate).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) }}</span>
            </div>
            <div class="flex items-center gap-2 bg-white/50 dark:bg-white/5 px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 backdrop-blur-md shadow-sm">
              <span class="material-symbols-outlined text-purple-600 dark:text-purple-400">location_on</span>
              <span class="text-gray-800 dark:text-gray-200">{{ ceremonyInfo.location || 'TBA' }}</span>
            </div>
          </div>

          <p class="text-base md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-12 animate-fade-in-up leading-relaxed font-light" style="animation-delay: 0.3s;">
            {{ $t('landing.hero.subtitle') }}
          </p>

          <div class="flex flex-col sm:flex-row items-center gap-4 animate-fade-in-up" style="animation-delay: 0.4s;">
            <router-link to="/login" class="group relative px-8 py-4 rounded-full overflow-hidden flex items-center gap-3 hover:scale-105 transition-transform duration-300 shadow-xl dark:shadow-2xl dark:shadow-blue-900/20">
              <div class="absolute inset-0 bg-gray-900 dark:bg-white"></div>
              <div class="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span class="relative z-10 text-white dark:text-gray-950 group-hover:text-white font-black uppercase tracking-widest text-sm transition-colors">{{ $t('landing.hero.register_btn') }}</span>
              <span class="relative z-10 material-symbols-outlined text-white dark:text-gray-950 group-hover:text-white transition-colors text-lg group-hover:translate-x-1">arrow_forward</span>
            </router-link>
            
            <button @click="scrollToBento" class="group flex items-center gap-3 px-8 py-4 rounded-full bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold text-sm hover:bg-white dark:hover:bg-white/10 transition-all duration-300 backdrop-blur-md">
              <span class="uppercase tracking-widest">{{ $t('landing.hero.programs_btn') }}</span>
              <span class="material-symbols-outlined text-lg group-hover:translate-y-1 transition-transform">south</span>
            </button>
          </div>
        </div>
      </section>

      <!-- ══════════════════ BENTO GRID (NEON BENTO) ══════════════════ -->
      <section id="features-bento" class="w-full py-32 px-6 relative z-10 flex flex-col items-center">
        <div class="w-full max-w-6xl">
          
          <div class="text-center mb-20 reveal">
            <h3 class="text-4xl md:text-5xl font-black mb-4">The Ultimate Experience</h3>
            <p class="text-gray-600 dark:text-gray-400 text-lg">Streamlined process designed for your special day.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 auto-rows-[280px]">
            
            <!-- Bento Item 1 -->
            <div class="md:col-span-2 md:row-span-1 group reveal relative overflow-hidden rounded-[2.5rem] bg-white/60 dark:bg-white/[0.03] border border-gray-200/50 dark:border-white/10 backdrop-blur-2xl transition-all duration-500 hover:border-blue-500/30 shadow-lg dark:shadow-none hover:shadow-2xl">
              <div class="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none"></div>
              <div class="absolute -inset-1 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"></div>
              <div class="relative h-full flex flex-col justify-between p-10">
                <div class="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 shadow-inner">
                  <span class="material-symbols-outlined text-3xl">app_registration</span>
                </div>
                <div>
                  <h4 class="text-3xl font-black mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Fast Registration</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-base max-w-md leading-relaxed">Confirm your attendance and guest count in a few simple clicks with our seamless onboarding.</p>
                </div>
              </div>
            </div>

            <!-- Bento Item 2 -->
            <div class="md:col-span-1 md:row-span-2 group reveal relative overflow-hidden rounded-[2.5rem] bg-white/60 dark:bg-white/[0.03] border border-gray-200/50 dark:border-white/10 backdrop-blur-2xl transition-all duration-500 hover:border-purple-500/30 shadow-lg dark:shadow-none hover:shadow-2xl" style="transition-delay: 100ms;">
              <div class="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none"></div>
              <div class="relative h-full flex flex-col items-center text-center p-10">
                <div class="flex-1 flex items-center justify-center w-full relative">
                  <div class="absolute inset-0 bg-purple-500/20 dark:bg-purple-500/30 blur-[40px] rounded-full animate-pulse-slow"></div>
                  <div class="relative w-40 h-40 bg-white/80 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-[2rem] flex items-center justify-center backdrop-blur-xl group-hover:scale-105 group-hover:rotate-3 transition-transform duration-500 shadow-xl">
                    <span class="material-symbols-outlined text-[80px] text-purple-600 dark:text-purple-400">qr_code_scanner</span>
                  </div>
                </div>
                <div class="mt-8">
                  <h4 class="text-2xl font-black mb-3">Smart QR Tickets</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-base leading-relaxed">Secure digital passes for you and your guests. Quick scan at the entrance.</p>
                </div>
              </div>
            </div>

            <!-- Bento Item 3 -->
            <div class="md:col-span-1 md:row-span-1 group reveal relative overflow-hidden rounded-[2.5rem] bg-white/60 dark:bg-white/[0.03] border border-gray-200/50 dark:border-white/10 backdrop-blur-2xl transition-all duration-500 hover:border-emerald-500/30 shadow-lg dark:shadow-none hover:shadow-2xl" style="transition-delay: 200ms;">
              <div class="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none"></div>
              <div class="relative h-full flex flex-col justify-between p-8">
                <div class="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 shadow-inner">
                  <span class="material-symbols-outlined text-2xl">checkroom</span>
                </div>
                <div>
                  <h4 class="text-xl font-black mb-2">Gown Booking</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">Reserve your size and schedule pickup.</p>
                </div>
              </div>
            </div>

            <!-- Bento Item 4 -->
            <div class="md:col-span-1 md:row-span-1 group reveal relative overflow-hidden rounded-[2.5rem] bg-white/60 dark:bg-white/[0.03] border border-gray-200/50 dark:border-white/10 backdrop-blur-2xl transition-all duration-500 hover:border-orange-500/30 shadow-lg dark:shadow-none hover:shadow-2xl" style="transition-delay: 300ms;">
              <div class="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none"></div>
              <div class="absolute -right-8 -bottom-8 opacity-[0.05] dark:opacity-[0.15] group-hover:opacity-[0.25] transition-opacity duration-500">
                <span class="material-symbols-outlined text-[150px]">event_seat</span>
              </div>
              <div class="relative h-full flex flex-col justify-between p-8">
                <div class="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400 mb-4 shadow-inner">
                  <span class="material-symbols-outlined text-2xl">airline_seat_recline_normal</span>
                </div>
                <div>
                  <h4 class="text-xl font-black mb-2">Seat Mapping</h4>
                  <p class="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">Find exactly where you and guests sit.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ══════════════════ MARQUEE GALLERY ══════════════════ -->
      <section id="gallery" class="w-full py-32 overflow-hidden relative z-10 bg-white/30 dark:bg-[#050b14]/50 border-y border-gray-200/50 dark:border-white/5 backdrop-blur-md">
        <div class="text-center mb-16 reveal">
          <span class="text-xs font-bold tracking-[0.2em] text-blue-600 dark:text-blue-400 uppercase">Moments of Glory</span>
          <h3 class="text-4xl md:text-5xl font-black mt-2 mb-4">The Greenwich Experience</h3>
        </div>

        <div class="relative w-full overflow-hidden flex group">
          <!-- Marquee Track -->
          <div class="flex gap-6 animate-marquee shrink-0 px-3">
            <div v-for="(img, idx) in marqueeImages" :key="idx" class="shrink-0 w-[300px] md:w-[400px] aspect-[4/3]">
              <div @click="openLightbox(img)" class="relative w-full h-full overflow-hidden rounded-[2rem] border border-gray-200/50 dark:border-white/10 shadow-lg cursor-pointer group/item bg-gray-100 dark:bg-white/5">
                <img loading="lazy" :src="img.src" :alt="img.caption" class="w-full h-full object-cover transition-transform duration-1000 group-hover/item:scale-110" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-500 flex items-end p-6">
                  <p class="text-white font-bold text-lg translate-y-4 group-hover/item:translate-y-0 transition-transform duration-500">{{ img.caption }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════ STATS SECTION (MASSIVE TYPOGRAPHY) ══════════════════ -->
      <section class="w-full py-40 px-6 relative z-10 flex flex-col items-center overflow-hidden" ref="aboutSectionRef">
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl flex justify-center pointer-events-none select-none opacity-100 dark:opacity-20">
          <span class="text-[10rem] md:text-[16rem] font-black leading-none text-gray-300 dark:text-white tracking-tighter whitespace-nowrap">LEGACY</span>
        </div>

        <div class="w-full max-w-6xl flex flex-col lg:flex-row items-center gap-16 relative z-10 transition-all duration-1000 ease-out"
          :class="hasAnimatedStats ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'">
          
          <div class="flex-1 space-y-8">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20">
              <span class="text-xs font-bold tracking-[0.2em] text-blue-600 dark:text-blue-400 uppercase">{{ $t('landing.about.badge') }}</span>
            </div>
            <h2 class="text-5xl md:text-6xl font-black leading-tight">
              A Legacy of <br/><span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-purple-500">Excellence</span>
            </h2>
            <p class="text-gray-600 dark:text-gray-400 text-xl leading-relaxed max-w-lg font-light">
              {{ $t('landing.about.desc1') }}
            </p>
            <div class="flex gap-12 pt-8 border-t border-gray-200/50 dark:border-white/10">
              <div>
                <span class="block text-6xl font-black mb-2 tracking-tighter">{{ yearsCount }}<span class="text-blue-500">+</span></span>
                <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">{{ $t('landing.about.stats_years') }}</span>
              </div>
              <div>
                <span class="block text-6xl font-black mb-2 tracking-tighter">{{ displayAlumniCount }}<span class="text-purple-500">+</span></span>
                <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">{{ $t('landing.about.stats_alumni') }}</span>
              </div>
            </div>
          </div>

          <div class="flex-1 relative w-full aspect-square max-w-lg mx-auto group">
            <div class="absolute inset-0 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-[3rem] blur-3xl opacity-20 dark:opacity-40 group-hover:opacity-50 transition-opacity duration-700"></div>
            <img src="@/assets/images/7.webp" alt="Graduation Moment"
              class="relative rounded-[3rem] shadow-2xl w-full object-cover aspect-square border border-gray-200/50 dark:border-white/10 group-hover:scale-[1.02] transition-transform duration-700" />
            
            <!-- Floating Element -->
            <div class="absolute -right-4 md:-right-12 bottom-10 bg-white/80 dark:bg-white/10 border border-gray-200 dark:border-white/20 backdrop-blur-2xl rounded-3xl p-6 flex items-center gap-4 animate-float shadow-2xl">
              <div class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center">
                <span class="material-symbols-outlined text-blue-600 dark:text-blue-400">school</span>
              </div>
              <div>
                <p class="text-sm font-black uppercase tracking-widest">Class of</p>
                <p class="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">2026</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- ══════════════════ CAMPUS NEWS (YOUTUBE STYLE) ══════════════════ -->
      <section id="campus-news" class="w-full py-24 px-6 relative z-10 flex flex-col items-center">
        <div class="w-full max-w-6xl">

          <!-- Section Header -->
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 reveal">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 mb-3">
                <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                <span class="text-xs font-bold tracking-[0.2em] text-red-600 dark:text-red-400 uppercase">Campus Feed</span>
              </div>
              <h3 class="text-4xl md:text-5xl font-black">
                {{ t('home.campus_news_title') }}
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400">
                  {{ campusLabel }}
                </span>
              </h3>
              <p class="text-gray-500 dark:text-gray-400 text-sm mt-2">{{ t('home.campus_news_subtitle', { campus: campusLabel }) }}</p>
            </div>
            <!-- Campus quick-switch tabs -->
            <div class="flex items-center gap-2 flex-wrap">
              <button
                v-for="c in campusTabs" :key="c.value"
                @click="switchCampusTab(c.value)"
                :class="[
                  'px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-200',
                  selectedCampus === c.value
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-lg'
                    : 'bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-blue-500/50'
                ]">
                {{ c.label }}
              </button>
            </div>
          </div>

          <!-- Skeleton Loading -->
          <div v-if="postsLoading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <div v-for="i in 8" :key="i" class="rounded-2xl overflow-hidden bg-white/60 dark:bg-white/[0.03] border border-gray-200/50 dark:border-white/10 animate-pulse">
              <div class="aspect-video bg-gray-200 dark:bg-white/10"></div>
              <div class="p-4 space-y-3">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-full bg-gray-200 dark:bg-white/10"></div>
                  <div class="flex-1 space-y-1.5">
                    <div class="h-2.5 bg-gray-200 dark:bg-white/10 rounded w-3/4"></div>
                    <div class="h-2 bg-gray-100 dark:bg-white/5 rounded w-1/2"></div>
                  </div>
                </div>
                <div class="h-3 bg-gray-200 dark:bg-white/10 rounded w-full"></div>
                <div class="h-3 bg-gray-100 dark:bg-white/5 rounded w-2/3"></div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-else-if="campusPosts.length === 0" class="flex flex-col items-center justify-center py-24 reveal">
            <div class="w-20 h-20 rounded-3xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center mb-6">
              <span class="material-symbols-outlined text-4xl text-gray-400">newspaper</span>
            </div>
            <p class="text-xl font-black text-gray-700 dark:text-gray-300">{{ t('home.no_articles_yet') }}</p>
            <p class="text-gray-500 dark:text-gray-500 text-sm mt-2">{{ t('home.no_articles_campus', { campus: campusLabel }) }}</p>
          </div>

          <!-- YouTube-style Grid -->
          <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <article
              v-for="post in campusPosts" :key="post.id"
              class="group reveal flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-white/[0.03] border border-gray-200/60 dark:border-white/10 hover:border-blue-500/40 dark:hover:border-blue-500/30 transition-all duration-300 hover:shadow-xl dark:hover:shadow-blue-900/10 cursor-pointer"
              @click="openPost(post)"
            >
              <!-- Thumbnail -->
              <div class="relative aspect-video bg-gray-100 dark:bg-white/5 overflow-hidden flex-shrink-0">
                <img
                  v-if="post.coverImage && post.coverImage !== 'default-post.jpg'"
                  :src="getPostImageUrl(post.coverImage)"
                  :alt="post.title"
                  class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div v-else class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/10 to-indigo-500/10">
                  <span class="material-symbols-outlined text-4xl text-blue-400/40">article</span>
                </div>
                <!-- Category badge -->
                <div class="absolute top-3 left-3">
                  <span :class="getCategoryClass(post.category)" class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    {{ post.category || 'News' }}
                  </span>
                </div>
                <!-- Hover overlay -->
                <div class="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div class="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <span class="material-symbols-outlined text-white text-2xl">open_in_new</span>
                  </div>
                </div>
              </div>

              <!-- Info row (YouTube style) -->
              <div class="flex gap-3 p-3 flex-1">
                <!-- Author avatar -->
                <div class="flex-shrink-0 mt-0.5">
                  <img
                    v-if="post.author?.profilePhoto"
                    :src="getPostImageUrl(post.author.profilePhoto)"
                    class="w-9 h-9 rounded-full object-cover border-2 border-gray-200 dark:border-white/10"
                    :alt="post.author.fullName"
                  />
                  <div v-else class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                    {{ post.author?.fullName?.charAt(0) || 'G' }}
                  </div>
                </div>
                <!-- Text -->
                <div class="flex-1 min-w-0">
                  <h4 class="text-sm font-bold text-gray-900 dark:text-white leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1">
                    {{ post.title }}
                  </h4>
                  <p class="text-xs text-gray-500 dark:text-gray-400 font-medium truncate">
                    {{ post.author?.fullName || 'Greenwich Staff' }}
                  </p>
                  <div class="flex items-center gap-3 mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                    <span class="flex items-center gap-1">
                      <span class="material-symbols-outlined text-sm leading-none">favorite</span>
                      {{ post.likes?.length || 0 }}
                    </span>
                    <span class="flex items-center gap-1">
                      <span class="material-symbols-outlined text-sm leading-none">chat_bubble</span>
                      {{ post._count?.comments || 0 }}
                    </span>
                    <span class="ml-auto whitespace-nowrap">{{ timeAgo(post.createdAt) }}</span>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <!-- Load More -->
          <div v-if="!postsLoading && campusPosts.length > 0 && postsPagination.page < postsPagination.totalPages" class="flex justify-center mt-10">
            <button
              @click="loadMorePosts"
              :disabled="postsLoadingMore"
              class="group flex items-center gap-3 px-8 py-3.5 rounded-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold text-sm hover:scale-105 transition-all duration-300 shadow-lg disabled:opacity-50"
            >
              <span v-if="!postsLoadingMore">Xem thêm bài viết</span>
              <span v-else>Đang tải...</span>
              <span class="material-symbols-outlined text-lg group-hover:translate-y-0.5 transition-transform">expand_more</span>
            </button>
          </div>

        </div>
      </section>

      <!-- Post Detail Modal -->
      <Teleport to="body">
        <Transition name="slide-up">
          <div v-if="activePost" class="fixed inset-0 z-[200] flex items-start justify-center p-4 pt-20 bg-black/80 backdrop-blur-xl overflow-y-auto" @click.self="activePost = null">
            <div class="relative w-full max-w-2xl bg-white dark:bg-[#0d1117] rounded-3xl overflow-hidden shadow-2xl border border-gray-200/50 dark:border-white/10 mb-8">
              <button @click="activePost = null" class="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/20 dark:bg-white/10 hover:bg-black/40 dark:hover:bg-white/20 flex items-center justify-center text-white transition-colors">
                <span class="material-symbols-outlined text-xl">close</span>
              </button>
              <div v-if="activePost.coverImage && activePost.coverImage !== 'default-post.jpg'" class="aspect-video">
                <img :src="getPostImageUrl(activePost.coverImage)" :alt="activePost.title" class="w-full h-full object-cover" />
              </div>
              <div class="p-8">
                <div class="flex items-center gap-3 mb-6">
                  <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {{ activePost.author?.fullName?.charAt(0) || 'G' }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ activePost.author?.fullName }}</p>
                    <p class="text-xs text-gray-500">{{ timeAgo(activePost.createdAt) }}</p>
                  </div>
                  <span :class="getCategoryClass(activePost.category)" class="flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">{{ activePost.category || 'News' }}</span>
                </div>
                <h2 class="text-2xl font-black text-gray-900 dark:text-white mb-4">{{ activePost.title }}</h2>
                <p class="text-gray-600 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-line">{{ activePost.content }}</p>
                <div class="flex items-center gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-white/10 text-sm text-gray-500 dark:text-gray-400">
                  <span class="flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-base">favorite</span>
                    {{ activePost.likes?.length || 0 }} lượt thích
                  </span>
                  <span class="flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-base">chat_bubble</span>
                    {{ activePost._count?.comments || 0 }} bình luận
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>

      <!-- ══════════════════ LIGHTBOX MODAL ══════════════════ -->
      <Teleport to="body">
        <Transition name="fade">
          <div v-if="isLightboxOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/90 backdrop-blur-2xl" @click.self="closeLightbox">
            <button @click="closeLightbox" class="absolute top-6 right-6 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-300 z-50">
              <span class="material-symbols-outlined text-3xl">close</span>
            </button>
            <div class="relative max-w-7xl max-h-[90vh] flex flex-col items-center animate-scaleUp pointer-events-none">
              <img loading="lazy" :src="selectedImage?.src" :alt="selectedImage?.caption" class="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10 pointer-events-auto" />
              <div class="mt-6 px-8 py-3 rounded-full bg-white/10 backdrop-blur-xl border border-white/20">
                <p class="text-white font-bold text-lg tracking-widest uppercase">{{ selectedImage?.caption }}</p>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>

    </main>

    <!-- ══════════════════ FOOTER ══════════════════ -->
    <div class="w-full relative z-10">
      <LandingFooter :nav-links="navLinks" class="bg-gray-100/50 dark:bg-[#020617] border-t border-gray-200/50 dark:border-white/5 backdrop-blur-md" />
    </div>

    <!-- AI Chatbot -->
    <FloatingChat />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue';
import { useIntersectionObserver } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.vue';
import FloatingChat from '@/components/common/FloatingChat.vue';
import LandingFooter from '@/components/landing/LandingFooter.vue';
import api from '@/services/api';

// Import marketing images
import img1 from '@/assets/images/1.webp';
import img2 from '@/assets/images/2.webp';
import img3 from '@/assets/images/3.webp';
import img4 from '@/assets/images/4.webp';
import img5 from '@/assets/images/5.webp';
import img6 from '@/assets/images/6.webp';
import img7 from '@/assets/images/7.webp';
import img8 from '@/assets/images/8.webp';
import img9 from '@/assets/images/9.webp';

const { t } = useI18n();

const originalImages = [
  { src: img4, caption: 'Academic Excellence' },
  { src: img6, caption: 'Vibrant Campus Life' },
  { src: img1, caption: 'Global Opportunities' },
  { src: img2, caption: 'Student Community' },
  { src: img8, caption: 'Graduation Day' },
  { src: img9, caption: 'Grand Ceremony' },
  { src: img3, caption: 'Modern Facilities' },
  { src: img5, caption: 'Creative Events' },
];

// Duplicate for marquee infinite effect
const marqueeImages = [...originalImages, ...originalImages];

// ── Lightbox State ──
const isLightboxOpen = ref(false);
const selectedImage = ref(null);

const openLightbox = (img) => {
  selectedImage.value = img;
  isLightboxOpen.value = true;
  document.body.style.overflow = 'hidden';
};

const closeLightbox = () => {
  isLightboxOpen.value = false;
  setTimeout(() => {
    selectedImage.value = null;
    document.body.style.overflow = '';
  }, 300);
};

// ── Nav links ──
const navLinks = computed(() => [
  { to: '/about', label: t('nav.about') },
  { to: '/programs', label: t('nav.programs') },
  { to: '/faq', label: t('nav.faq') },
  { to: '/contact', label: t('nav.contact') },
]);

// ── Sticky header ──
const scrolled = ref(false);
const onScroll = () => { scrolled.value = window.scrollY > 50; };
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
onUnmounted(() => window.removeEventListener('scroll', onScroll));

// ── Scroll to Bento ──
const scrollToBento = () => {
  document.getElementById('features-bento')?.scrollIntoView({ behavior: 'smooth' });
};

// ── Stats animation ──
const aboutSectionRef = ref(null);
const yearsCount = ref(0);
const alumniCount = ref(0);
const hasAnimatedStats = ref(false);
const displayAlumniCount = computed(() =>
  alumniCount.value >= 20000 ? '20k' : (alumniCount.value / 1000).toFixed(1) + 'k'
);

const selectedCampus = ref('HCM');
const ceremonyInfo = ref(null);

// Campus news state
const campusPosts = ref([]);
const postsLoading = ref(false);
const postsLoadingMore = ref(false);
const postsPagination = ref({ page: 1, totalPages: 1 });
const activePost = ref(null);

const campusTabs = [
  { value: 'HCM', label: 'HCM' },
  { value: 'HN',  label: 'HN' },
  { value: 'DN',  label: 'ĐN' },
  { value: 'CT',  label: 'CT' },
];

const campusLabelMap = { HCM: 'Hồ Chí Minh', HN: 'Hà Nội', DN: 'Đà Nẵng', CT: 'Cần Thơ' };
const campusLabel = computed(() => campusLabelMap[selectedCampus.value] || selectedCampus.value);

const getPostImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'https://greenwich-ceremony.onrender.com';
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
};

const getCategoryClass = (cat) => {
  const map = {
    announcement: 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300',
    news:         'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300',
    event:        'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300',
    update:       'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300',
  };
  return map[cat] || 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400';
};

const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(dateStr).toLocaleDateString('vi-VN');
};

const openPost = (post) => { activePost.value = post; };

const fetchPosts = async (append = false) => {
  if (!append) {
    postsLoading.value = true;
    campusPosts.value = [];
  } else {
    postsLoadingMore.value = true;
  }
  try {
    const page = append ? postsPagination.value.page + 1 : 1;
    const res = await api.get('/posts', {
      params: { campus: selectedCampus.value, authorRole: 'staff', limit: 8, page }
    });
    if (res.data.success) {
      const newPosts = res.data.data.posts || [];
      campusPosts.value = append ? [...campusPosts.value, ...newPosts] : newPosts;
      postsPagination.value = res.data.data.pagination || { page: 1, totalPages: 1 };
      // Re-observe newly rendered cards so reveal animation fires correctly
      await nextTick();
      document.querySelectorAll('.reveal:not(.revealed)').forEach(el => {
        revealObserver.value?.observe(el);
      });
    }
  } catch (err) {
    console.error('Failed to fetch posts:', err);
  } finally {
    postsLoading.value = false;
    postsLoadingMore.value = false;
  }
};

const loadMorePosts = () => fetchPosts(true);

const switchCampusTab = (campus) => {
  selectedCampus.value = campus;
  fetchSettings();
  fetchPosts();
};

const handleCampusChange = () => {
  fetchSettings();
  fetchPosts();
};

const fetchSettings = async () => {
  try {
    const res = await api.get(`/settings/public?campus=${selectedCampus.value}`);
    if (res.data.success) {
      ceremonyInfo.value = res.data.data.settings;
    }
  } catch (err) {
    console.error('Failed to fetch settings:', err);
  }
};

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  fetchSettings();
  fetchPosts();
});

const animateValue = (refVar, start, end, duration) => {
  let t0 = null;
  const step = (ts) => {
    if (!t0) t0 = ts;
    const p = Math.min((ts - t0) / duration, 1);
    refVar.value = Math.floor(p * (end - start) + start);
    if (p < 1) window.requestAnimationFrame(step);
    else refVar.value = end;
  };
  window.requestAnimationFrame(step);
};

useIntersectionObserver(aboutSectionRef, ([{ isIntersecting }]) => {
  if (isIntersecting && !hasAnimatedStats.value) {
    hasAnimatedStats.value = true;
    animateValue(yearsCount, 0, 15, 1800);
    animateValue(alumniCount, 0, 20000, 2200);
  }
}, { threshold: 0.3 });

const revealObserver = ref(null);

onMounted(() => {
  revealObserver.value = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.value?.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.value.observe(el);
  });
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;700;900&display=swap');

.font-montserrat {
  font-family: 'Montserrat', sans-serif;
}

.bg-noise {
  background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E');
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(30px); filter: blur(10px); }
  to   { opacity: 1; transform: translateY(0); filter: blur(0); }
}
.animate-fade-in-up { 
  opacity: 0;
  animation: fade-in-up 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; 
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-15px); }
}
.animate-float { animation: float 6s ease-in-out infinite; }

@keyframes pulse-slow {
  0%, 100% { opacity: 0.4; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.1); }
}
.animate-pulse-slow {
  animation: pulse-slow 10s ease-in-out infinite;
}

@keyframes marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(calc(-50% - 0.75rem)); } /* account for gap */
}
.animate-marquee {
  width: max-content;
  animation: marquee 40s linear infinite;
}
.group:hover .animate-marquee {
  animation-play-state: paused;
}

/* Reveal Animation on Scroll */
.reveal {
  opacity: 0;
  transform: translateY(40px);
  filter: blur(5px);
  transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: opacity, transform, filter;
}

.reveal.revealed {
  opacity: 1;
  transform: translateY(0);
  filter: blur(0);
}

/* Lightbox Animations */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.16,1,0.3,1);
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(24px);
}

@keyframes scaleUp {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.animate-scaleUp {
  animation: scaleUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
