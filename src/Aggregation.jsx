import React, { useState } from 'react';
import { Play, CheckCircle, Trophy, Brain, Zap, Database, TrendingUp } from 'lucide-react';
// import { curriculum } from './constants/Curriculum';

export default function Aggregation() {
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);

   const curriculum = [
      {
        section: "Foundation",
        icon: Database,
        color: "blue",
        lessons: [
          {
            id: 1,
            title: "What is Aggregation Pipeline?",
            difficulty: "Beginner",
            concept: "Aggregation is a framework for data processing. Think of it as a series of stages where data flows through, getting transformed at each step.",
            code: `// Basic pipeline structure
  db.collection.aggregate([
    { stage1 },
    { stage2 },
    { stage3 }
  ])
  
  // Example: Orders → Filter → Group → Sort
  db.orders.aggregate([
    { $match: { status: "completed" } },
    { $group: { _id: "$userId", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } }
  ])`,
            keyPoints: [
              "Each stage transforms documents",
              "Output of one stage = input of next",
              "Order matters! Put $match early for performance",
              "Can have multiple stages of same type"
            ],
            realWorld: "Like a factory assembly line - raw data enters, transformed data exits"
          },
          {
            id: 2,
            title: "$match - Filtering Documents",
            difficulty: "Beginner",
            concept: "Filter documents before processing. ALWAYS use early in pipeline for performance.",
            code: `// Basic filtering
  db.users.aggregate([
    { $match: { age: { $gte: 18 } } }
  ])
  
  // Multiple conditions (AND)
  db.products.aggregate([
    { $match: { 
      category: "electronics",
      price: { $lt: 1000 },
      inStock: true 
    }}
  ])
  
  // OR conditions
  db.orders.aggregate([
    { $match: { 
      $or: [
        { status: "shipped" },
        { status: "delivered" }
      ]
    }}
  ])`,
            keyPoints: [
              "Uses same query syntax as find()",
              "Create indexes on match fields",
              "Put $match as early as possible",
              "Reduces documents for later stages"
            ],
            realWorld: "E-commerce: Filter products by category, price range, availability"
          },
          {
            id: 3,
            title: "$project - Field Selection",
            difficulty: "Beginner",
            concept: "Select which fields to include/exclude and create computed fields.",
            code: `// Include specific fields
  db.users.aggregate([
    { $project: { 
      name: 1,
      email: 1,
      _id: 0
    }}
  ])
  
  // Computed fields
  db.orders.aggregate([
    { $project: {
      orderId: "$_id",
      total: { $add: ["$subtotal", "$tax"] },
      year: { $year: "$createdAt" }
    }}
  ])`,
            keyPoints: [
              "1 = include, 0 = exclude",
              "Can't mix include/exclude (except _id)",
              "Use for calculations, formatting",
              "Reduces document size early"
            ],
            realWorld: "API responses: Format data exactly as frontend needs"
          },
          {
            id: 4,
            title: "$group - Aggregating Data",
            difficulty: "Beginner",
            concept: "Group documents by field(s) and perform calculations. Most powerful aggregation stage.",
            code: `// Count documents per group
  db.orders.aggregate([
    { $group: {
      _id: "$status",
      count: { $sum: 1 }
    }}
  ])
  
  // Multiple aggregations
  db.sales.aggregate([
    { $group: {
      _id: "$productId",
      totalRevenue: { $sum: "$amount" },
      avgPrice: { $avg: "$price" },
      minPrice: { $min: "$price" },
      maxPrice: { $max: "$price" }
    }}
  ])
  
  // Collect values into arrays
  db.orders.aggregate([
    { $group: {
      _id: "$userId",
      orderIds: { $push: "$_id" },
      uniqueProducts: { $addToSet: "$productId" }
    }}
  ])`,
            keyPoints: [
              "_id defines grouping key",
              "$sum: 1 counts documents",
              "$push creates arrays",
              "$addToSet removes duplicates"
            ],
            realWorld: "Analytics: Daily revenue, user activity stats, product performance"
          }
        ]
      },
      {
        section: "Intermediate Operations",
        icon: Brain,
        color: "purple",
        lessons: [
          {
            id: 5,
            title: "$sort & $limit & $skip",
            difficulty: "Beginner",
            concept: "Sort results and control pagination.",
            code: `// Sort ascending/descending
  db.products.aggregate([
    { $sort: { price: 1, name: 1 } }
  ])
  
  // Top N pattern
  db.users.aggregate([
    { $match: { active: true } },
    { $sort: { points: -1 } },
    { $limit: 10 }
  ])
  
  // Pagination
  db.posts.aggregate([
    { $sort: { createdAt: -1 } },
    { $skip: 20 },
    { $limit: 10 }
  ])`,
            keyPoints: [
              "Put $sort after $match",
              "Can sort by multiple fields",
              "Memory limit: 100MB",
              "$limit before $skip = wrong"
            ],
            realWorld: "Leaderboards, pagination, top sellers"
          },
          {
            id: 6,
            title: "$lookup - Joining Collections",
            difficulty: "Intermediate",
            concept: "Join data from other collections (like SQL JOIN).",
            code: `// Basic lookup
  db.orders.aggregate([
    {
      $lookup: {
        from: "products",
        localField: "productId",
        foreignField: "_id",
        as: "productDetails"
      }
    }
  ])
  
  // Lookup with pipeline
  db.orders.aggregate([
    {
      $lookup: {
        from: "users",
        let: { userId: "$userId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$userId"] } } },
          { $project: { name: 1, email: 1 } }
        ],
        as: "customer"
      }
    }
  ])`,
            keyPoints: [
              "Returns array (even single match)",
              "Use $unwind to flatten",
              "Can be slow - index keys",
              "Pipeline syntax is flexible"
            ],
            realWorld: "Order with user + product info"
          },
          {
            id: 7,
            title: "$unwind - Deconstructing Arrays",
            difficulty: "Intermediate",
            concept: "Convert array field into separate documents.",
            code: `// Basic unwind
  db.orders.aggregate([
    { $unwind: "$items" }
  ])
  
  // Preserve null/empty
  db.orders.aggregate([
    { $unwind: { 
      path: "$items",
      preserveNullAndEmptyArrays: true 
    }}
  ])
  
  // Analyze items
  db.orders.aggregate([
    { $unwind: "$items" },
    { $group: {
      _id: "$items.productId",
      totalSold: { $sum: "$items.quantity" }
    }}
  ])`,
            keyPoints: [
              "Creates multiple docs from one",
              "Use after $lookup to flatten",
              "Increases document count",
              "Useful for nested data"
            ],
            realWorld: "Order items analysis, tags analytics"
          },
          {
            id: 8,
            title: "$addFields - Adding Fields",
            difficulty: "Intermediate",
            concept: "Add new fields while keeping all existing fields.",
            code: `// Add simple fields
  db.orders.aggregate([
    { $addFields: {
      total: { $add: ["$subtotal", "$tax"] },
      isPremium: { $gte: ["$total", 100] }
    }}
  ])
  
  // Conditional fields
  db.users.aggregate([
    { $addFields: {
      status: {
        $switch: {
          branches: [
            { case: { $gte: ["$points", 1000] }, then: "Gold" },
            { case: { $gte: ["$points", 500] }, then: "Silver" }
          ],
          default: "Bronze"
        }
      }
    }}
  ])`,
            keyPoints: [
              "Keeps all original fields",
              "Use for calculations",
              "Can reference new fields",
              "Better than $project for adding"
            ],
            realWorld: "Add flags, computed prices, distance"
          }
        ]
      },
      {
        section: "Advanced Techniques",
        icon: Zap,
        color: "orange",
        lessons: [
          {
            id: 9,
            title: "$facet - Multiple Pipelines",
            difficulty: "Advanced",
            concept: "Run multiple aggregation pipelines in parallel.",
            code: `// Get analytics + data together
  db.products.aggregate([
    { $match: { category: "electronics" } },
    {
      $facet: {
        products: [
          { $sort: { sales: -1 } },
          { $limit: 20 }
        ],
        stats: [
          { $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            avgPrice: { $avg: "$price" }
          }}
        ]
      }
    }
  ])`,
            keyPoints: [
              "Each sub-pipeline independent",
              "Returns object with results",
              "Great for dashboards",
              "Reduces multiple queries"
            ],
            realWorld: "Dashboard APIs: data + stats in one call"
          },
          {
            id: 10,
            title: "$bucket - Categorizing",
            difficulty: "Advanced",
            concept: "Group documents into ranges.",
            code: `// Manual buckets
  db.users.aggregate([
    {
      $bucket: {
        groupBy: "$age",
        boundaries: [0, 18, 30, 50, 100],
        default: "Other",
        output: {
          count: { $sum: 1 }
        }
      }
    }
  ])
  
  // Auto buckets
  db.products.aggregate([
    {
      $bucketAuto: {
        groupBy: "$price",
        buckets: 5,
        output: {
          count: { $sum: 1 }
        }
      }
    }
  ])`,
            keyPoints: [
              "$bucket needs boundaries",
              "$bucketAuto creates even groups",
              "Great for histograms",
              "For numeric categorization"
            ],
            realWorld: "Age groups, price ranges, ratings"
          },
          {
            id: 11,
            title: "$geoNear - Location Queries",
            difficulty: "Advanced",
            concept: "Find documents near a point. Must be first stage.",
            code: `// Find nearby stores
  db.stores.aggregate([
    {
      $geoNear: {
        near: { 
          type: "Point", 
          coordinates: [-73.99, 40.75] 
        },
        distanceField: "distance",
        maxDistance: 5000,
        spherical: true,
        query: { status: "open" }
      }
    },
    { $limit: 10 }
  ])
  
  // Requires index:
  // db.stores.createIndex({ location: "2dsphere" })`,
            keyPoints: [
              "MUST be first stage",
              "Requires 2dsphere index",
              "Coordinates: [lng, lat]",
              "Distance in meters"
            ],
            realWorld: "Store locators, delivery, ride-sharing"
          },
          {
            id: 12,
            title: "$graphLookup - Recursive",
            difficulty: "Advanced",
            concept: "Traverse graph/tree structures.",
            code: `// Find all reports under manager
  db.employees.aggregate([
    { $match: { name: "CEO" } },
    {
      $graphLookup: {
        from: "employees",
        startWith: "$_id",
        connectFromField: "_id",
        connectToField: "managerId",
        as: "allReports",
        maxDepth: 5
      }
    }
  ])
  
  // Social network
  db.users.aggregate([
    { $match: { _id: userId } },
    {
      $graphLookup: {
        from: "users",
        startWith: "$friends",
        connectFromField: "friends",
        connectToField: "_id",
        as: "network",
        maxDepth: 2
      }
    }
  ])`,
            keyPoints: [
              "Recursively follows relationships",
              "Use maxDepth to limit",
              "Can be memory intensive",
              "For hierarchical data"
            ],
            realWorld: "Org charts, category trees, social networks"
          }
        ]
      },
      {
        section: "Performance & Best Practices",
        icon: TrendingUp,
        color: "green",
        lessons: [
          {
            id: 13,
            title: "Indexing Strategies",
            difficulty: "Advanced",
            concept: "Proper indexes make aggregations 100x faster.",
            code: `// Index for $match
  db.orders.createIndex({ 
    status: 1, 
    createdAt: -1 
  })
  
  // Compound index for match + sort
  db.products.createIndex({ 
    category: 1, 
    price: -1 
  })
  
  // Geospatial index (REQUIRED)
  db.locations.createIndex({ 
    coordinates: "2dsphere" 
  })
  
  // Check index usage
  db.collection.aggregate(
    [...], 
    { explain: true }
  )`,
            keyPoints: [
              "Index $match fields first",
              "Compound indexes for match+sort",
              "$geoNear requires geo index",
              "Use explain() to verify"
            ],
            realWorld: "CRITICAL - queries from seconds to milliseconds"
          },
          {
            id: 14,
            title: "Pipeline Optimization",
            difficulty: "Advanced",
            concept: "Write efficient pipelines that scale.",
            code: `// ❌ BAD - Filter late
  db.orders.aggregate([
    { $lookup: {...} },
    { $match: { status: "completed" } }
  ])
  
  // ✅ GOOD - Filter early
  db.orders.aggregate([
    { $match: { status: "completed" } },
    { $lookup: {...} }
  ])
  
  // ✅ GOOD - Limit fields
  db.orders.aggregate([
    { $match: {...} },
    { $project: { userId: 1, total: 1 } },
    { $lookup: {...} }
  ])
  
  // ✅ GOOD - Use index for sort
  db.orders.aggregate([
    { $match: {...} },
    { $sort: { total: -1 } },
    { $limit: 10 }
  ])`,
            keyPoints: [
              "$match early",
              "$project early",
              "Index match/sort fields",
              "$limit after $sort",
              "Avoid $lookup when possible"
            ],
            realWorld: "Production queries on millions of docs"
          },
          {
            id: 15,
            title: "Real-World Patterns",
            difficulty: "Advanced",
            concept: "Common patterns for backend engineers.",
            code: `// Paginated API with metadata
  db.products.aggregate([
    { $match: { category: category } },
    {
      $facet: {
        metadata: [
          { $count: "total" }
        ],
        data: [
          { $sort: { sales: -1 } },
          { $skip: (page - 1) * 20 },
          { $limit: 20 }
        ]
      }
    }
  ])
  
  // Leaderboard with rankings
  db.users.aggregate([
    { $sort: { score: -1 } },
    { $limit: 100 },
    {
      $setWindowFields: {
        sortBy: { score: -1 },
        output: {
          rank: { $rank: {} }
        }
      }
    }
  ])
  
  // Time-series daily stats
  db.metrics.aggregate([
    {
      $group: {
        _id: {
          year: { $year: "$timestamp" },
          month: { $month: "$timestamp" },
          day: { $dayOfMonth: "$timestamp" }
        },
        avgValue: { $avg: "$value" },
        count: { $sum: 1 }
      }
    }
  ])`,
            keyPoints: [
              "Combine patterns for complex queries",
              "Use $facet for metadata",
              "Window functions for rankings",
              "Group by date parts for time-series"
            ],
            realWorld: "APIs, dashboards, reports, analytics"
          }
        ]
      }
    ];

  const allLessons = curriculum.flatMap(section => section.lessons);
  const progress = (completedLessons.length / allLessons.length) * 100;

  const getDifficultyColor = (difficulty) => {
    const colors = {
      Beginner: 'bg-green-500',
      Intermediate: 'bg-yellow-500',
      Advanced: 'bg-red-500'
    };
    return colors[difficulty] || 'bg-gray-500';
  };

  const getSectionColor = (color) => {
    const colors = {
      blue: { bg: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500' },
      purple: { bg: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-500' },
      orange: { bg: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500' },
      green: { bg: 'bg-green-500', text: 'text-green-400', border: 'border-green-500' }
    };
    return colors[color];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Trophy className="w-16 h-16 text-yellow-400" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-3">MongoDB Aggregation Mastery</h1>
          <p className="text-slate-300 text-lg mb-4">Complete course for backend engineers</p>
          
          <div className="max-w-md mx-auto">
            <div className="flex justify-between text-sm text-slate-400 mb-2">
              <span>{completedLessons.length} / {allLessons.length} lessons</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {curriculum.map((section, sIdx) => {
            const SectionIcon = section.icon;
            const colors = getSectionColor(section.color);
            const sectionCompleted = section.lessons.filter(l => completedLessons.includes(l.id)).length;
            
            return (
              <div key={sIdx} className={`border-2 ${colors.border} rounded-xl overflow-hidden`}>
                <div className={`${colors.bg} bg-opacity-20 p-6 border-b-2 ${colors.border}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <SectionIcon className={`w-8 h-8 ${colors.text}`} />
                      <div>
                        <h2 className="text-2xl font-bold text-white">{section.section}</h2>
                        <p className="text-slate-300 text-sm mt-1">
                          {sectionCompleted} / {section.lessons.length} completed
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {section.lessons.map((lesson) => {
                    const isActive = activeLesson === lesson.id;
                    const isCompleted = completedLessons.includes(lesson.id);

                    return (
                      <div
                        key={lesson.id}
                        className={`bg-slate-900 rounded-lg border-2 transition-all ${
                          isActive ? 'border-blue-500 ring-4 ring-blue-500 ring-opacity-30' : 'border-slate-800'
                        }`}
                      >
                        <div
                          className="p-5 cursor-pointer"
                          onClick={() => setActiveLesson(isActive ? null : lesson.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3 flex-1">
                              <div className="mt-1">
                                {isCompleted ? (
                                  <CheckCircle className="w-6 h-6 text-green-400" />
                                ) : (
                                  <div className="w-6 h-6 rounded-full border-2 border-slate-600 flex items-center justify-center text-slate-400 text-xs font-bold">
                                    {lesson.id}
                                  </div>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="text-xl font-bold text-white">{lesson.title}</h3>
                                  <span className={`${getDifficultyColor(lesson.difficulty)} text-white text-xs px-2 py-1 rounded`}>
                                    {lesson.difficulty}
                                  </span>
                                </div>
                                <p className="text-slate-300 text-sm">{lesson.concept}</p>
                              </div>
                            </div>
                            <Play className={`w-5 h-5 transition-transform ml-3 ${isActive ? 'rotate-90 text-blue-400' : 'text-slate-500'}`} />
                          </div>
                        </div>

                        {isActive && (
                          <div className="border-t border-slate-700 p-5 space-y-4">
                            <div>
                              <h4 className="text-blue-400 font-semibold mb-2">Code Example</h4>
                              <pre className="bg-slate-950 p-4 rounded border border-slate-700 overflow-x-auto">
                                <code className="text-sm text-slate-200 font-mono">{lesson.code}</code>
                              </pre>
                            </div>

                            <div className="bg-purple-500 bg-opacity-10 border border-purple-500 rounded p-4">
                              <h4 className="text-purple-300 font-semibold mb-2">💡 Key Points</h4>
                              <ul className="space-y-1">
                                {lesson.keyPoints.map((point, idx) => (
                                  <li key={idx} className="text-slate-300 text-sm flex items-start gap-2">
                                    <span className="text-purple-400 mt-1">•</span>
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="bg-green-500 bg-opacity-10 border border-green-500 rounded p-4">
                              <h4 className="text-green-300 font-semibold mb-2">🌍 Real World Use</h4>
                              <p className="text-slate-300 text-sm">{lesson.realWorld}</p>
                            </div>

                            <button
                              onClick={() => {
                                if (!isCompleted) {
                                  setCompletedLessons([...completedLessons, lesson.id]);
                                }
                              }}
                              disabled={isCompleted}
                              className={`w-full py-2 rounded font-semibold transition-all ${
                                isCompleted
                                  ? 'bg-green-500 bg-opacity-20 text-green-300 cursor-not-allowed'
                                  : 'bg-blue-500 text-white hover:bg-blue-600'
                              }`}
                            >
                              {isCompleted ? '✓ Completed' : 'Mark as Complete'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-gradient-to-r from-yellow-900 to-orange-900 rounded-lg p-6 border border-yellow-700">
          <h3 className="text-xl font-bold text-white mb-4">🚀 Pro Tips for Backend Engineers</h3>
          <ul className="space-y-2 text-slate-200 text-sm">
            <li>• Always put <code className="bg-black bg-opacity-30 px-2 py-1 rounded">$match</code> as early as possible</li>
            <li>• Create indexes on fields used in <code className="bg-black bg-opacity-30 px-2 py-1 rounded">$match</code> and <code className="bg-black bg-opacity-30 px-2 py-1 rounded">$sort</code></li>
            <li>• Use <code className="bg-black bg-opacity-30 px-2 py-1 rounded">$project</code> to reduce document size early</li>
            <li>• Test queries with <code className="bg-black bg-opacity-30 px-2 py-1 rounded">.explain("executionStats")</code></li>
            <li>• Limit results when testing large collections</li>
            <li>• Avoid <code className="bg-black bg-opacity-30 px-2 py-1 rounded">$lookup</code> in hot paths - denormalize when possible</li>
          </ul>
        </div>
      </div>
    </div>
  );
}