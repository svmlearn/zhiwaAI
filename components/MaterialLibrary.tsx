import React from 'react';
import { Material } from '../types';
import { Tag, Bookmark, ExternalLink } from 'lucide-react';

const MOCK_MATERIALS: Material[] = [
  {
    id: 'm1',
    title: '浙江"千万工程"',
    category: '生态建设',
    tags: ['乡村振兴', '浙江经验', '生态文明'],
    summary: '浙江省自2003年起实施"千村示范、万村整治"工程，20年持之以恒，造就了万千美丽乡村，造福了万千农民群众。',
    data: ['受益村庄3万+', '获得联合国地球卫士奖'],
    quotes: ['绿水青山就是金山银山'],
    usage: '适用于乡村振兴、环境治理、久久为功的实干精神类题目。'
  },
  {
    id: 'm2',
    title: '新质生产力',
    category: '经济建设',
    tags: ['科技创新', '高质量发展'],
    summary: '特点是创新，关键在质优，本质是先进生产力。',
    data: [],
    quotes: ['科技是第一生产力'],
    usage: '适用于经济转型、科技创新、人才引进类题目。'
  },
  {
    id: 'm3',
    title: '枫桥经验',
    category: '社会建设',
    tags: ['基层治理', '群众路线'],
    summary: '坚持矛盾不上交，平安不出事，服务不缺位。',
    data: [],
    quotes: ['依靠群众就地化解矛盾'],
    usage: '适用于基层矛盾调解、群众工作、社会治理现代化题目。'
  }
];

interface MaterialLibraryProps {
  onBack: () => void;
}

const MaterialLibrary: React.FC<MaterialLibraryProps> = ({ onBack }) => {
  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-slate-800">智能素材库</h2>
        <button onClick={onBack} className="text-slate-500 hover:text-primary-600 font-medium">
            返回
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 mb-6 no-scrollbar">
          {['全部', '政治建设', '经济建设', '文化建设', '社会建设', '生态建设'].map((cat, i) => (
              <button key={i} className={`px-4 py-2 rounded-full whitespace-nowrap ${i === 0 ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-primary-300'}`}>
                  {cat}
              </button>
          ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_MATERIALS.map(material => (
              <div key={material.id} className="bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow p-6 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                      <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded uppercase tracking-wider">
                          {material.category}
                      </span>
                      <Bookmark className="text-slate-300 hover:text-primary-500 cursor-pointer" size={20}/>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">{material.title}</h3>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-3 flex-grow">
                      {material.summary}
                  </p>
                  
                  <div className="space-y-3 mb-6">
                      {material.quotes.length > 0 && (
                          <div className="bg-amber-50 p-2 rounded text-xs text-amber-800 italic border-l-2 border-amber-300">
                              "{material.quotes[0]}"
                          </div>
                      )}
                  </div>

                  <div className="flex flex-wrap gap-2 mt-auto">
                      {material.tags.map(tag => (
                          <span key={tag} className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
                              <Tag size={10} /> {tag}
                          </span>
                      ))}
                  </div>
              </div>
          ))}
      </div>
    </div>
  );
};

export default MaterialLibrary;