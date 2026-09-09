import { auth } from "@/auth";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";
import { Bell, Bot, Camera, ChefHat, CircleHelp, LayoutDashboard, LogOut, MoreVertical, Plus, Refrigerator, Send, Settings, ShoppingCart, Timer, Utensils, UtensilsCrossed } from "lucide-react";

export default async function Dashboard() {
    const session = await auth();
    console.log(session);
    if (!session?.user) {
        redirect("/login");
    }

    const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:8000";
    const apiSecret = process.env.BACKEND_API_SECRET || process.env.INTERNAL_API_SECRET || "";
    const res = await fetch(`${backendUrl}/api/preferences?provider=${session.user.provider}&provider_account_id=${session.user.providerAccountId}`, {
        headers: {
            "x-internal-secret": apiSecret
        }
    });

    if (res.status === 404) {
        redirect("/onboarding");
    }

    return (
        <div className="antialiased flex h-screen overflow-hidden bg-surface text-on-surface w-full">
            
{/*  Side Navigation (Web)  */}
<nav className="hidden lg:flex flex-col h-screen py-md px-base w-64 border-r border-outline-variant bg-surface-container-low transition-transform duration-300 ease-in-out shrink-0">
<div className="flex items-center gap-sm mb-lg px-sm">
<UtensilsCrossed className="w-8 h-8 text-primary" />
<h1 className="font-headline-md text-headline-md text-primary font-bold tracking-tight">CAT</h1>
</div>
<div className="flex items-center gap-sm mb-lg px-sm">
<div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border-2 border-outline-variant">
<img alt="Chef Profile" className="w-full h-full object-cover" data-alt="A close up, soft focus portrait of an elegant chef wearing a pristine white apron in a sunlit kitchen. The lighting is warm and natural, casting soft shadows. The mood is professional yet inviting, reflecting a high-end culinary environment." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfwsbbhePRP56QG5PGYoMYjzmjx4w6hQ-8LTuVs7avldJrP0K57kpkMZA2I8dp6L5h_Dd8-7s3zIwdsAiAliU0Sp6MD5igufRK8w6UwRZ49fqT2PmHzbJm44VOgF2_ROAy1P-Ww9TvE225IdD7aw0JIBYHMbSQBq42sv9fagk9Riowmu0gsckzwFIqrWCT-fkwK_qTEiVLgcRuRSWwXaVCjhCbJJY2nggYoo0184-MII7EmZpMg03WGw" />
</div>
<div>
<p className="font-label-md text-label-md text-on-surface">Chef de Cuisine</p>
<p className="font-caption text-caption text-on-surface-variant mt-1">Modern Hearth Assistant</p>
</div>
</div>
<div className="flex flex-col gap-xs flex-grow">
<a className="flex items-center gap-sm px-sm py-sm rounded-lg bg-secondary-container text-on-secondary-container font-label-md text-label-md font-bold transition-all hover:bg-secondary-container/80 group" href="#">
<LayoutDashboard className="w-5 h-5" />
<span className="">Dashboard</span>
</a>
<a className="flex items-center gap-sm px-sm py-sm rounded-lg text-on-surface-variant font-label-md text-label-md transition-all hover:bg-surface-container-highest hover:text-on-surface group" href="#">
<Refrigerator className="w-5 h-5" />
<span className="">Pantry</span>
</a>
<a className="flex items-center gap-sm px-sm py-sm rounded-lg text-on-surface-variant font-label-md text-label-md transition-all hover:bg-surface-container-highest hover:text-on-surface group" href="#">
<Utensils className="w-5 h-5" />
<span className="">Recipes</span>
</a>

<a className="flex items-center gap-sm px-sm py-sm rounded-lg text-on-surface-variant font-label-md text-label-md transition-all hover:bg-surface-container-highest hover:text-on-surface group" href="#">
<Settings className="w-5 h-5" />
<span className="">Settings</span>
</a>
</div>
<div className="mt-auto flex flex-col gap-sm">
<button className="w-full bg-primary text-on-primary py-sm px-md font-label-md text-label-md flex justify-center items-center gap-sm hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-ambient btn-press h-[48px] rounded-lg">
<ChefHat className="w-4 h-4" />
                Start Cooking Now
            </button>
<div className="border-t border-outline-variant pt-sm flex flex-col gap-xs">
<a className="flex items-center gap-sm px-sm py-xs rounded-lg text-on-surface-variant font-label-md text-label-md transition-all hover:bg-surface-container-highest hover:text-on-surface" href="#">
<CircleHelp className="w-4 h-4" />
<span className="">Help</span>
</a>
<SignOutButton className="flex items-center gap-sm px-sm py-xs rounded-lg text-on-surface-variant font-label-md text-label-md transition-all hover:bg-surface-container-highest hover:text-on-surface w-full">
<LogOut className="w-4 h-4" />
<span className="">Logout</span>
</SignOutButton>
</div>
</div>
</nav>
{/*  Top Navigation (Mobile)  */}
<header className="lg:hidden flex justify-between items-center px-margin-mobile py-base w-full sticky top-0 z-40 bg-surface shadow-sm border-b border-outline-variant">
<div className="flex items-center gap-sm">
<UtensilsCrossed className="w-6 h-6 text-primary" />
<span className="font-headline-md text-headline-md font-bold text-primary">Modern Hearth</span>
</div>
<div className="flex items-center gap-md text-on-surface-variant">
<button className="hover:text-primary transition-colors"><Bell className="w-5 h-5" /></button>
<button className="hover:text-primary transition-colors"><ShoppingCart className="w-5 h-5" /></button>
<div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant">
<img alt="User Profile Avatar" className="w-full h-full object-cover" data-alt="A close up, soft focus portrait of an elegant chef wearing a pristine white apron in a sunlit kitchen. The lighting is warm and natural, casting soft shadows. The mood is professional yet inviting, reflecting a high-end culinary environment." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLNaaEMmh1i7Fw5m0rIbMQJImeUf6c8aF3KluUZWMxrvbA3oGK0CVQLRz99U8SfQ6W4XR7x3B6uZJnNVfdI7JoUbfvvnYKwk17p8QnsxJWqMtWyjwKTxNt2aRt8YaetC1141Yemlhtu_xg4sPzOGYeRwl85LCAyVnks3U-0hlNfJAuE1ZKz4_C7d0sevohsgl-T1xloJAU-ywBdPUu5UyptYeBE8eHmP9YO-UxFsmeR-EJZ9w4KEvQcg" />
</div>
</div>
</header>
{/*  Main Content Area  */}
<main className="flex-1 overflow-y-auto w-full lg:px-margin-desktop px-margin-mobile py-lg pb-xl flex flex-col">
{/*  Header Section  */}
<header className="mb-lg shrink-0">
<h2 className="font-headline-xl text-headline-xl lg:text-headline-xl text-headline-lg-mobile text-on-surface mb-sm">Welcome home, Chef</h2>
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">Your pantry is well-stocked for the weekend. Check out the latest curated ideas from your assistant.</p>
</header>
<div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter flex-1 min-h-0">
{/*  Left Column: Pantry Vertical List (Occupies 4 cols on XL)  */}
<div className="xl:col-span-4 flex flex-col gap-sm overflow-hidden h-[500px] xl:h-auto">
<div className="flex justify-between items-center mb-2">
<div>
<h3 className="font-headline-lg text-headline-lg text-on-surface">Your Pantry</h3>
<p className="font-body-md text-body-md text-on-surface-variant mt-1">42 items tracked</p>
</div>
<button aria-label="Scan groceries" title="Scan groceries" className="bg-surface-container-highest text-on-surface border border-outline-variant p-2 flex items-center justify-center hover:bg-surface-container-high transition-colors btn-press h-10 w-10 rounded-lg shrink-0"><Camera className="w-5 h-5 text-primary" /></button>
</div>
<div className="bg-surface-container-lowest shadow-ambient border border-outline-variant/30 flex-1 overflow-y-auto p-2 rounded-xl">
<div className="flex flex-col gap-1">
{/*  Pantry Item 1  */}
<div className="flex items-center justify-between p-sm border-b border-outline-variant/30 last:border-0 hover:bg-surface-container-high transition-colors cursor-pointer rounded-xl">
<div className="flex items-center gap-sm">
<div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
<span className="text-xl">🥑</span>
</div>
<div>
<p className="font-label-md text-label-md text-on-surface">Avocados</p>
<p className="font-caption text-caption text-on-surface-variant">3 ripe</p>
</div>
</div>
<span className="px-2 py-1 bg-secondary/10 text-secondary rounded-full font-caption text-[10px] font-semibold uppercase tracking-wider">Fresh</span>
</div>
{/*  Pantry Item 2  */}
<div className="flex items-center justify-between p-sm border-b border-outline-variant/30 last:border-0 hover:bg-surface-container-high transition-colors cursor-pointer rounded-xl">
<div className="flex items-center gap-sm">
<div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
<span className="text-xl">🍅</span>
</div>
<div>
<p className="font-label-md text-label-md text-on-surface">Heirloom Tomatoes</p>
<p className="font-caption text-caption text-on-surface-variant">4 medium</p>
</div>
</div>
<span className="px-2 py-1 bg-secondary/10 text-secondary rounded-full font-caption text-[10px] font-semibold uppercase tracking-wider">Fresh</span>
</div>
{/*  Pantry Item 3  */}
<div className="flex items-center justify-between p-sm border-b border-outline-variant/30 last:border-0 hover:bg-surface-container-high transition-colors cursor-pointer rounded-xl">
<div className="flex items-center gap-sm">
<div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
<span className="text-xl">🌾</span>
</div>
<div>
<p className="font-label-md text-label-md text-on-surface">Artisan Flour</p>
<p className="font-caption text-caption text-on-surface-variant">2 kg</p>
</div>
</div>
<span className="px-2 py-1 bg-surface-variant text-on-surface-variant rounded-full font-caption text-[10px] font-semibold uppercase tracking-wider">Staple</span>
</div>
{/*  Pantry Item 4  */}
<div className="flex items-center justify-between p-sm border-b border-outline-variant/30 last:border-0 hover:bg-surface-container-high transition-colors cursor-pointer rounded-xl">
<div className="flex items-center gap-sm">
<div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
<span className="text-xl">🥚</span>
</div>
<div>
<p className="font-label-md text-label-md text-on-surface">Farm Eggs</p>
<p className="font-caption text-caption text-on-surface-variant">1 dozen</p>
</div>
</div>
<span className="px-2 py-1 bg-surface-variant text-on-surface-variant rounded-full font-caption text-[10px] font-semibold uppercase tracking-wider">Staple</span>
</div>
{/*  Add Item  */}
<div className="flex items-center justify-center p-sm hover:bg-surface-container-high transition-colors cursor-pointer rounded-xl text-primary font-label-md text-label-md gap-2 mt-2">
<Plus className="w-4 h-4" />
                            Manually Add Item
                        </div>
</div>
</div>
</div>
{/*  Right Column: AI Assistant & Integrated Recipes (Occupies 8 cols on XL)  */}
<div className="xl:col-span-8 flex flex-col h-[600px] xl:h-full mt-lg xl:mt-0">
<div className="bg-surface-container-lowest shadow-ambient border border-outline-variant/30 flex flex-col flex-1 overflow-hidden rounded-xl">
<div className="p-md border-b border-outline-variant/30 bg-surface-container-low flex items-center justify-between gap-sm">
<div className="flex items-center gap-sm">
<div className="w-10 h-10 bg-primary-container rounded-full flex items-center justify-center text-on-primary-container shadow-sm">
<Bot className="w-5 h-5" />
</div>
<div>
<h3 className="font-label-md text-label-md text-on-surface font-bold">Cooking Assistant</h3>

</div>
</div>
<button className="text-on-surface-variant hover:text-primary transition-colors">
<MoreVertical className="w-5 h-5" />
</button>
</div>
<div className="flex-1 p-md overflow-y-auto flex flex-col gap-lg bg-surface/30 relative">
{/*  Decorative background element  */}
<div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#974400 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
{/*  AI Message 1  */}
<div className="flex gap-sm relative z-10">
<div className="w-8 h-8 bg-primary-container rounded-full flex items-center justify-center text-on-primary-container shrink-0 shadow-sm">
<Bot className="w-4 h-4" />
</div>
<div className="flex flex-col gap-sm max-w-[90%]">
<div className="bg-surface p-sm rounded-tl-none shadow-sm border border-outline-variant/20 rounded-xl">
<p className="font-body-md text-body-md text-on-surface">Hello Chef. I noticed you have fresh basil, heirloom tomatoes, and artisan flour in your pantry. I&apos;ve curated a few dinner ideas based on your fresh produce.</p>
</div>
{/*  Integrated Recipes inside Chat  */}
<div className="flex gap-md overflow-x-auto pb-2 snap-x hide-scrollbar">
{/*  Recipe Card 1  */}
<div className="snap-start shrink-0 w-[260px] bg-surface-container-lowest shadow-sm overflow-hidden group cursor-pointer border border-outline-variant/30 hover:shadow-ambient transition-all rounded-xl">
<div className="h-32 w-full relative">
<img alt="Warm Tomato Bisque" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="A beautifully plated bowl of creamy tomato bisque, garnished with fresh basil and a swirl of cream. The soup sits on a rustic wooden table illuminated by soft, warm morning light, emphasizing a high-end, cozy culinary aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBvk-38xJQzmbdWoE_qhDZMMXi7Luja54KDac_yT5XGGGheFmOwzNOSeq9qO63MsLFvTknzsfbWYiUKbmg21EIF_NVccPSkbXk-HCJWmHK81RRt-ukOm8GhdSEE5y2bi8mkQN1E-Q3VW_85iuo-qYiX6UFL6VLVXmYlDD36ZDHWe9rEsVjfmZWxWBqIDwvw5hltzzBuY3rkvVpCN23KosnEiCV5quI_H4LOCXSt2GwJWNtvmNzvDCzTcg" />
<div className="absolute top-2 right-2 bg-surface/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
<Timer className="w-3 h-3 text-tertiary" />
<span className="font-caption text-caption text-on-surface font-semibold">30m</span>
</div>
</div>
<div className="p-sm">
<div className="flex gap-1 mb-2">
<span className="px-2 py-0.5 bg-surface-container rounded-full font-caption text-[10px] text-on-surface-variant">Vegetarian</span>
<span className="px-2 py-0.5 bg-surface-container rounded-full font-caption text-[10px] text-on-surface-variant">Comfort</span>
</div>
<h4 className="font-label-md text-label-md text-on-surface mb-1 line-clamp-1 font-bold">Warm Tomato Bisque</h4>
<p className="font-caption text-caption text-on-surface-variant line-clamp-2">Perfect for chilly evenings, using your fresh garden tomatoes.</p>
</div>
</div>
{/*  Recipe Card 2  */}
<div className="snap-start shrink-0 w-[260px] bg-surface-container-lowest shadow-sm overflow-hidden group cursor-pointer border border-outline-variant/30 hover:shadow-ambient transition-all rounded-xl">
<div className="h-32 w-full relative">
<img alt="Sage Butter Pasta" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" data-alt="A plate of fresh, handmade pasta tossed in a glossy brown butter sauce with crispy sage leaves. The dish is presented on an elegant, minimalist ceramic plate under soft, directional spotlighting that highlights the rich textures and warm tones." src="https://lh3.googleusercontent.com/aida-public/AB6AXuA3U86cgMey0wqoE0rUNpsB8gvZDxzFVXUw1rEpXfh0cAJCW2uzlWvy71d_ODgKYghiQ6TQ4uruwB67xzWcKKKIy6a-YIrP9QsPtaEhg311aTvUAkV717VEWhsnXEWfopnIjlM9XtSmTRYybupQDQYlweyBVadTuibqZjhjuPMufU18OSr2l20vCeA4ueqd5gSJz0GZWyMptDndXS29GOouh1rK-qJGIK9JE7GGXXUhpCq0559-wjxx-Q" />
<div className="absolute top-2 right-2 bg-surface/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
<Timer className="w-3 h-3 text-tertiary" />
<span className="font-caption text-caption text-on-surface font-semibold">20m</span>
</div>
</div>
<div className="p-sm">
<div className="flex gap-1 mb-2">
<span className="px-2 py-0.5 bg-surface-container rounded-full font-caption text-[10px] text-on-surface-variant">Quick</span>
<span className="px-2 py-0.5 bg-surface-container rounded-full font-caption text-[10px] text-on-surface-variant">Pasta</span>
</div>
<h4 className="font-label-md text-label-md text-on-surface mb-1 line-clamp-1 font-bold">Sage Butter Pasta</h4>
<p className="font-caption text-caption text-on-surface-variant line-clamp-2">A simple, elegant dish utilizing your artisan flour and fresh herbs.</p>
</div>
</div>
</div>
</div>
</div>
{/*  User Suggestion Chips  */}
<div className="flex flex-wrap gap-2 ml-10 relative z-10">
<button className="bg-surface-container-highest px-4 py-2 font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-colors border border-outline-variant/40 hover:border-primary/30 hover:text-primary rounded-lg">
                                Suggest a quick lunch instead
                            </button>
<button className="bg-surface-container-highest px-4 py-2 font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-colors border border-outline-variant/40 hover:border-primary/30 hover:text-primary rounded-lg">
                                What else can I make?
                            </button>
</div>
</div>
<div className="p-sm border-t border-outline-variant/30 bg-surface">
<div className="relative flex items-center">
<input className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-4 pl-5 pr-14 font-body-md text-body-md placeholder-on-surface-variant/70 rounded-xl" placeholder="Ask your assistant for recipe ideas, techniques, or tips..." type="text" />
<button className="absolute right-3 w-10 h-10 flex items-center justify-center text-primary bg-primary/10 hover:bg-primary/20 transition-colors rounded-lg">
<Send className="w-5 h-5" />
</button>
</div>
</div>
</div>
</div>
</div>
</main>






        </div>
    );
}
