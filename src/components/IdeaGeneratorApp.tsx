import { useState } from 'react';
import { Search, Menu, X, User, Lightbulb, Calendar, Filter, Share, Heart, Eye, ChevronRight, Sparkles, Zap } from 'lucide-react';

const IdeaGeneratorApp = () => {
  const [currentView, setCurrentView] = useState('home');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [generationProgress, setGenerationProgress] = useState(0);

  const categories = ['Web3', 'SaaS', 'AI Tools', 'DeFi', 'NFTs', 'E-commerce', 'Fintech', 'Healthcare'];
  
  const sampleIdeas = [
    {
      id: 1,
      title: "DeFi Yield Optimizer",
      tagline: "AI-powered yield farming strategy automation",
      category: "DeFi",
      potentialARR: "$2.5M",
      views: 1247,
      likes: 89,
      date: "2025-08-14",
      description: "An intelligent platform that automatically optimizes DeFi yield farming strategies by analyzing market conditions, gas fees, and risk factors in real-time.",
      marketOpportunity: "The DeFi yield farming market is expected to reach $50B by 2026, with increasing demand for automated strategies.",
      growthStrategies: ["Partner with major DeFi protocols", "Integrate with popular wallets", "Community-driven strategy sharing"],
      businessModel: "Freemium model with 0.5% performance fee on managed assets",
      trendAnalysis: "Rising interest in passive DeFi income generation"
    },
    {
      id: 2,
      title: "AI Code Review Assistant",
      tagline: "Intelligent code quality and security analysis",
      category: "AI Tools",
      potentialARR: "$5.2M",
      views: 2156,
      likes: 143,
      date: "2025-08-13",
      description: "An AI-powered tool that provides comprehensive code reviews, security vulnerability detection, and optimization suggestions integrated directly into developer workflows.",
      marketOpportunity: "Developer tools market is growing at 23% CAGR, reaching $28B by 2025.",
      growthStrategies: ["GitHub marketplace integration", "Enterprise sales to dev teams", "Open source community building"],
      businessModel: "Subscription tiers: $29/month individual, $99/month team, custom enterprise pricing",
      trendAnalysis: "Increasing focus on code security and developer productivity"
    },
    {
      id: 3,
      title: "Virtual Event Networking",
      tagline: "Metaverse-powered professional networking platform",
      category: "Web3",
      potentialARR: "$1.8M",
      views: 892,
      likes: 67,
      date: "2025-08-12",
      description: "A virtual reality platform for professional networking events with AI-powered matchmaking and blockchain-verified credentials.",
      marketOpportunity: "Virtual events market expected to reach $504B by 2028 as remote work continues.",
      growthStrategies: ["Partner with conference organizers", "Corporate team building packages", "Professional association integration"],
      businessModel: "Event hosting fees + premium networking features subscription",
      trendAnalysis: "Hybrid work driving demand for virtual professional interactions"
    }
  ];

  const generateIdea = () => {
    setIsGenerating(true);
    setGenerationProgress(0);
    
    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const toggleExpanded = (id: number) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  const IdeaCard = ({ idea }: { idea: any }) => {
    const isExpanded = expandedCard === idea.id;
    
    return (
      <div className={`rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl ${
        isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
      } ${isExpanded ? 'col-span-full' : ''}`}>
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-5 h-5 text-blue-500" />
                <span className={`px-2 py-1 text-xs rounded-full ${
                  isDarkMode ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'
                }`}>
                  {idea.category}
                </span>
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {idea.title}
              </h3>
              <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {idea.tagline}
              </p>
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                {idea.potentialARR}
              </div>
              <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Potential ARR
              </div>
            </div>
          </div>

          {isExpanded && (
            <div className="space-y-4 mb-4">
              <div>
                <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Description
                </h4>
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {idea.description}
                </p>
              </div>
              <div>
                <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Market Opportunity
                </h4>
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {idea.marketOpportunity}
                </p>
              </div>
              <div>
                <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Growth Strategies
                </h4>
                <ul className={`text-sm space-y-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {idea.growthStrategies.map((strategy: string, index: number) => (
                    <li key={index} className="flex items-center gap-2">
                      <ChevronRight className="w-3 h-3" />
                      {strategy}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Business Model
                </h4>
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {idea.businessModel}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {idea.views}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                {idea.likes}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => toggleExpanded(idea.id)}
                className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isExpanded ? 'Less' : 'More'}
              </button>
              <button className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                <Share className="w-4 h-4" />
              </button>
              <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                Build This?
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 shadow-sm ${
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      } border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                  IdeaAI
                </span>
              </div>
              <nav className="hidden md:flex items-center gap-6">
                <button 
                  onClick={() => setCurrentView('home')}
                  className={`text-sm font-medium transition-colors ${
                    currentView === 'home' ? 'text-blue-500' : isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Daily Ideas
                </button>
                <button 
                  onClick={() => setCurrentView('archive')}
                  className={`text-sm font-medium transition-colors ${
                    currentView === 'archive' ? 'text-blue-500' : isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Archive
                </button>
                <button className={`text-sm font-medium transition-colors ${
                  isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                }`}>
                  Categories
                </button>
                <button className={`text-sm font-medium transition-colors ${
                  isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                }`}>
                  About
                </button>
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search ideas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`pl-10 pr-4 py-2 rounded-lg border text-sm w-64 ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2 rounded-lg transition-colors ${
                  isDarkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {isDarkMode ? '🌙' : '☀️'}
              </button>
              <button className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}>
                <User className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className={`py-16 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-gray-800 via-gray-900 to-black' 
          : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className={`text-4xl md:text-6xl font-bold mb-6 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Your Daily Startup Idea
            <br />
            <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              Generated by AI
            </span>
          </h1>
          <p className={`text-xl mb-8 max-w-2xl mx-auto ${
            isDarkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Discover innovative startup ideas powered by advanced AI analysis of market trends, 
            emerging technologies, and consumer needs.
          </p>
          
          {isGenerating && (
            <div className="mb-8">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-blue-500 animate-pulse" />
                <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  Analyzing trends and generating your idea...
                </span>
              </div>
              <div className={`w-64 mx-auto h-2 rounded-full overflow-hidden ${
                isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
              }`}>
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
                  style={{ width: `${generationProgress}%` }}
                />
              </div>
            </div>
          )}
          
          <button
            onClick={generateIdea}
            disabled={isGenerating}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
          >
            <Sparkles className="w-5 h-5" />
            {isGenerating ? 'Generating...' : "Generate Today's Idea"}
          </button>
          
          <div className="mt-6 text-sm text-gray-500 flex items-center justify-center gap-1">
            <Zap className="w-4 h-4" />
            Powered by Grok AI
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className={`rounded-xl p-6 ${
              isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            }`}>
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-blue-500" />
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Categories
                </h3>
              </div>
              <div className="space-y-2">
                {categories.map(category => (
                  <label key={category} className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={selectedFilters.includes(category)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFilters([...selectedFilters, category]);
                        } else {
                          setSelectedFilters(selectedFilters.filter(f => f !== category));
                        }
                      }}
                      className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {category}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Ideas Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Latest Ideas
                </h2>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Fresh startup concepts generated daily
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  August 14, 2025
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {sampleIdeas
                .filter(idea => 
                  selectedFilters.length === 0 || selectedFilters.includes(idea.category)
                )
                .filter(idea => 
                  searchTerm === '' || 
                  idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  idea.tagline.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  idea.category.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map(idea => (
                  <IdeaCard key={idea.id} idea={idea} />
                ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={`border-t mt-16 ${
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                  IdeaAI
                </span>
              </div>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Daily Ideas for Builders
              </p>
            </div>
            <div>
              <h4 className={`font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Product
              </h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Daily Ideas</a></li>
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Archive</a></li>
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Categories</a></li>
              </ul>
            </div>
            <div>
              <h4 className={`font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Company
              </h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>About</a></li>
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Privacy Policy</a></li>
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Terms</a></li>
              </ul>
            </div>
            <div>
              <h4 className={`font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Community
              </h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Twitter</a></li>
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Discord</a></li>
                <li><a href="#" className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>Contact</a></li>
              </ul>
            </div>
          </div>
          <div className={`border-t pt-8 mt-8 text-center text-sm ${
            isDarkMode ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-600'
          }`}>
            © 2025 IdeaAI - Daily Ideas for Builders
          </div>
        </div>
      </footer>
    </div>
  );
};

export default IdeaGeneratorApp;
