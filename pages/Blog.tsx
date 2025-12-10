import React from 'react';
import { Calendar, User, ArrowRight, Tag } from 'lucide-react';

const Blog: React.FC = () => {
  const posts = [
    {
      id: 1,
      title: "The Future of Anti-Counterfeit Technology",
      excerpt: "How blockchain immutable ledgers are changing the landscape of luxury good verification and consumer trust.",
      author: "Sarah Jenkins",
      date: "Oct 24, 2024",
      category: "Technology",
      image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=2832"
    },
    {
      id: 2,
      title: "Supply Chain Transparency Report Q3",
      excerpt: "An in-depth look at global logistics efficiency and the rising demand for end-to-end product traceability.",
      author: "David Chen",
      date: "Oct 18, 2024",
      category: "Market Insights",
      image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=2940"
    },
    {
      id: 3,
      title: "Implementing QR Verification in Retail",
      excerpt: "Best practices for retailers integrating point-of-sale verification systems to boost customer confidence.",
      author: "Elena Rodriguez",
      date: "Oct 12, 2024",
      category: "Guides",
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?auto=format&fit=crop&q=80&w=2940"
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">The Ledger</h1>
          <p className="text-slate-500 mt-2 text-lg">Insights, updates, and news from the ChainGuard team.</p>
        </div>
        <div className="mt-4 md:mt-0">
          <button className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            View All Articles &rarr;
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {posts.map((post) => (
          <article 
            key={post.id} 
            className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="relative h-48 overflow-hidden">
              <img 
                src={post.image} 
                alt={post.title} 
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                  {post.category}
                </span>
              </div>
            </div>
            
            <div className="flex-1 p-6 flex flex-col">
              <div className="flex items-center text-xs text-slate-400 mb-3 space-x-4">
                <div className="flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {post.date}
                </div>
                <div className="flex items-center">
                  <User className="w-3 h-3 mr-1" />
                  {post.author}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-3 leading-snug group-hover:text-indigo-600 transition-colors">
                {post.title}
              </h3>
              
              <p className="text-slate-500 text-sm mb-6 line-clamp-3 flex-1">
                {post.excerpt}
              </p>
              
              <div className="mt-auto pt-4 border-t border-slate-50">
                <button className="flex items-center text-sm font-semibold text-indigo-600 group-hover:text-indigo-700 transition-colors">
                  Read Full Story <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Newsletter Section */}
      <div className="bg-slate-900 rounded-2xl p-8 md:p-12 relative overflow-hidden mt-12">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full blur-[100px] opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-white max-w-xl">
            <h3 className="text-2xl font-bold mb-2">Subscribe to our newsletter</h3>
            <p className="text-slate-400">Get the latest supply chain trends and security updates delivered directly to your inbox.</p>
          </div>
          <div className="w-full md:w-auto flex gap-3">
             <input 
              type="email" 
              placeholder="Enter your email" 
              className="bg-white/10 border border-white/20 text-white placeholder-slate-400 rounded-lg px-4 py-3 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
             />
             <button className="bg-white text-slate-900 font-bold px-6 py-3 rounded-lg hover:bg-slate-100 transition-colors">
               Subscribe
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blog;