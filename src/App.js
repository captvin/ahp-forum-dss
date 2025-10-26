import React, { useState } from 'react';
import { Calculator, CheckCircle, XCircle, TrendingUp } from 'lucide-react';

const AHPSystem = () => {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState('Memilih Tech Stack Backend Terbaik');
  const [criteria, setCriteria] = useState(['Efisiensi Resource', 'Performa', 'Komunitas', 'Skalabilitas']);
  const [alternatives, setAlternatives] = useState(['Express.js', 'Golang', 'Fastify.js', 'Laravel']);
  const [criteriaMatrix, setCriteriaMatrix] = useState(Array(4).fill(null).map(() => Array(4).fill(1)));
  const [alternativeMatrices, setAlternativeMatrices] = useState({});
  const [results, setResults] = useState(null);
  const [currentCriterion, setCurrentCriterion] = useState(0);

  const ahpScale = [
    { value: 1, label: 'Sama penting' },
    { value: 2, label: 'Sedikit lebih penting' },
    { value: 3, label: 'Cukup penting' },
    { value: 4, label: 'Lebih penting' },
    { value: 5, label: 'Sangat penting' },
    { value: 6, label: 'Sangat lebih penting' },
    { value: 7, label: 'Jauh lebih penting' },
    { value: 8, label: 'Amat sangat penting' },
    { value: 9, label: 'Mutlak lebih penting' }
  ];

  const randomIndex = {
    1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49
  };

  const calculateEigenvector = (matrix) => {
    const n = matrix.length;
    const colSums = Array(n).fill(0);
    
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        colSums[j] += matrix[i][j];
      }
    }
    
    const normalized = matrix.map(row => 
      row.map((val, j) => val / colSums[j])
    );
    
    const eigenvector = normalized.map(row => 
      row.reduce((sum, val) => sum + val, 0) / n
    );
    
    return eigenvector;
  };

  const calculateConsistency = (matrix, eigenvector) => {
    const n = matrix.length;
    const weightedSum = Array(n).fill(0);
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        weightedSum[i] += matrix[i][j] * eigenvector[j];
      }
    }
    
    const lambdaMax = weightedSum.reduce((sum, val, i) => 
      sum + val / eigenvector[i], 0
    ) / n;
    
    const ci = (lambdaMax - n) / (n - 1);
    const ri = randomIndex[n] || 1.12;
    const cr = ci / ri;
    
    return { lambdaMax, ci, cr };
  };

  const updateCriteriaMatrix = (i, j, value) => {
    const newMatrix = criteriaMatrix.map(row => [...row]);
    const numValue = parseFloat(value);
    
    if (numValue === 0) {
      newMatrix[i][j] = 1;
      newMatrix[j][i] = 1;
    } else if (numValue > 0) {
      newMatrix[i][j] = numValue;
      newMatrix[j][i] = 1 / numValue;
    } else {
      newMatrix[i][j] = 1 / Math.abs(numValue);
      newMatrix[j][i] = Math.abs(numValue);
    }
    setCriteriaMatrix(newMatrix);
  };

  const updateAlternativeMatrix = (criterionIndex, i, j, value) => {
    const key = `criterion_${criterionIndex}`;
    const currentMatrix = alternativeMatrices[key] || 
      Array(alternatives.length).fill(null).map(() => Array(alternatives.length).fill(1));
    
    const newMatrix = currentMatrix.map(row => [...row]);
    const numValue = parseFloat(value);
    
    if (numValue === 0) {
      newMatrix[i][j] = 1;
      newMatrix[j][i] = 1;
    } else if (numValue > 0) {
      newMatrix[i][j] = numValue;
      newMatrix[j][i] = 1 / numValue;
    } else {
      newMatrix[i][j] = 1 / Math.abs(numValue);
      newMatrix[j][i] = Math.abs(numValue);
    }
    
    setAlternativeMatrices({
      ...alternativeMatrices,
      [key]: newMatrix
    });
  };

  const calculateResults = () => {
    const criteriaWeights = calculateEigenvector(criteriaMatrix);
    const criteriaCR = calculateConsistency(criteriaMatrix, criteriaWeights);
    
    const alternativeScores = {};
    const alternativeCRs = {};
    
    criteria.forEach((_, criterionIndex) => {
      const key = `criterion_${criterionIndex}`;
      const matrix = alternativeMatrices[key];
      
      if (matrix) {
        const weights = calculateEigenvector(matrix);
        const consistency = calculateConsistency(matrix, weights);
        
        alternativeScores[key] = weights;
        alternativeCRs[key] = consistency.cr;
      }
    });
    
    const finalScores = alternatives.map((_, altIndex) => {
      let score = 0;
      criteria.forEach((_, critIndex) => {
        const key = `criterion_${critIndex}`;
        if (alternativeScores[key]) {
          score += alternativeScores[key][altIndex] * criteriaWeights[critIndex];
        }
      });
      return score;
    });
    
    const rankedAlternatives = alternatives.map((alt, i) => ({
      name: alt,
      score: finalScores[i]
    })).sort((a, b) => b.score - a.score);
    
    setResults({
      criteriaWeights,
      criteriaCR: criteriaCR.cr,
      alternativeScores,
      alternativeCRs,
      finalScores,
      rankedAlternatives
    });
    
    setStep(5);
  };

  const renderSetup = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tujuan</label>
        <input
          type="text"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Kriteria (pisahkan dengan koma)</label>
        <input
          type="text"
          value={criteria.join(', ')}
          onChange={(e) => setCriteria(e.target.value.split(',').map(s => s.trim()))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Alternatif (pisahkan dengan koma)</label>
        <input
          type="text"
          value={alternatives.join(', ')}
          onChange={(e) => setAlternatives(e.target.value.split(',').map(s => s.trim()))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      
      <button
        onClick={() => {
          setCriteriaMatrix(Array(criteria.length).fill(null).map(() => Array(criteria.length).fill(1)));
          setAlternativeMatrices({});
          setStep(2);
        }}
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        Lanjut ke Perbandingan Kriteria
      </button>
    </div>
  );

  const renderCriteriaComparison = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Perbandingan Berpasangan Kriteria</h3>
      <p className="text-sm text-gray-600">Geser slider ke kiri atau kanan untuk menentukan tingkat kepentingan</p>
      
      <div className="space-y-4">
        {criteria.map((crit1, i) => 
          criteria.slice(i + 1).map((crit2, j) => {
            const actualJ = i + j + 1;
            const currentValue = criteriaMatrix[i][actualJ];
            let sliderValue = 0;
            
            if (currentValue >= 1) {
              sliderValue = currentValue;
            } else {
              sliderValue = -1 / currentValue;
            }
            
            const getLabel = (val) => {
              const absVal = Math.abs(val);
              const scale = ahpScale.find(s => s.value === Math.round(absVal));
              return scale ? scale.label : 'Sama penting';
            };
            
            return (
              <div key={`${i}-${actualJ}`} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className={`font-medium ${sliderValue < 0 ? 'text-blue-600' : 'text-gray-500'}`}>
                    {crit1}
                  </span>
                  <span className="text-gray-400 text-sm">vs</span>
                  <span className={`font-medium ${sliderValue > 0 ? 'text-blue-600' : 'text-gray-500'}`}>
                    {crit2}
                  </span>
                </div>
                
                <div className="relative">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1 px-2">
                    <span>← 9x lebih penting</span>
                    <span className="text-gray-400">Sama</span>
                    <span>9x lebih penting →</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 relative h-8 flex items-center">
                      <input
                        type="range"
                        min="-9"
                        max="9"
                        step="1"
                        value={sliderValue}
                        onChange={(e) => updateCriteriaMatrix(i, actualJ, e.target.value)}
                        className="w-full cursor-pointer"
                      />
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-0.5 h-8 bg-gray-400 pointer-events-none z-10"></div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-2 text-center">
                  {sliderValue === 0 ? (
                    <p className="text-sm font-medium text-gray-600">
                      Sama penting
                    </p>
                  ) : sliderValue < 0 ? (
                    <p className="text-sm font-medium text-blue-600">
                      <span className="font-bold">{crit1}</span> {Math.abs(sliderValue)}x lebih penting
                      <span className="text-xs block text-gray-500 mt-1">{getLabel(sliderValue)}</span>
                    </p>
                  ) : (
                    <p className="text-sm font-medium text-green-600">
                      <span className="font-bold">{crit2}</span> {sliderValue}x lebih penting
                      <span className="text-xs block text-gray-500 mt-1">{getLabel(sliderValue)}</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      
      <div className="flex gap-3">
        <button
          onClick={() => setStep(1)}
          className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Kembali
        </button>
        <button
          onClick={() => setStep(3)}
          className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Lanjut ke Perbandingan Alternatif
        </button>
      </div>
    </div>
  );

  const renderAlternativeComparison = () => {
    const key = `criterion_${currentCriterion}`;
    const matrix = alternativeMatrices[key] || 
      Array(alternatives.length).fill(null).map(() => Array(alternatives.length).fill(1));

    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">Perbandingan Alternatif</h3>
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-sm font-medium text-blue-900">
            Kriteria: {criteria[currentCriterion]}
          </p>
          <p className="text-xs text-blue-700 mt-1">
            Kriteria {currentCriterion + 1} dari {criteria.length}
          </p>
        </div>
        
        <div className="space-y-4">
          {alternatives.map((alt1, i) => 
            alternatives.slice(i + 1).map((alt2, j) => {
              const actualJ = i + j + 1;
              const currentValue = matrix[i][actualJ];
              let sliderValue = 0;
              
              if (currentValue >= 1) {
                sliderValue = currentValue;
              } else {
                sliderValue = -1 / currentValue;
              }
              
              const getLabel = (val) => {
                const absVal = Math.abs(val);
                const scale = ahpScale.find(s => s.value === Math.round(absVal));
                return scale ? scale.label : 'Sama penting';
              };
              
              return (
                <div key={`${i}-${actualJ}`} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`font-medium ${sliderValue < 0 ? 'text-blue-600' : 'text-gray-500'}`}>
                      {alt1}
                    </span>
                    <span className="text-gray-400 text-sm">vs</span>
                    <span className={`font-medium ${sliderValue > 0 ? 'text-blue-600' : 'text-gray-500'}`}>
                      {alt2}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-500 w-8 text-right">9x</span>
                    <div className="flex-1 relative">
                      <input
                        type="range"
                        min="-9"
                        max="9"
                        step="1"
                        value={sliderValue}
                        onChange={(e) => updateAlternativeMatrix(currentCriterion, i, actualJ, e.target.value)}
                        className="w-full"
                        style={{
                          background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((sliderValue + 9) / 18) * 50}%, #e5e7eb ${((sliderValue + 9) / 18) * 50}%, #e5e7eb 50%, #e5e7eb ${50 + ((sliderValue) / 18) * 50}%, #10b981 ${50 + ((sliderValue) / 18) * 50}%, #10b981 100%)`
                        }}
                      />
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-6 bg-gray-400 pointer-events-none"></div>
                    </div>
                    <span className="text-xs text-gray-500 w-8">9x</span>
                  </div>
                  
                  <div className="mt-2 text-center">
                    {sliderValue === 0 ? (
                      <p className="text-sm font-medium text-gray-600">
                        Sama penting
                      </p>
                    ) : sliderValue < 0 ? (
                      <p className="text-sm font-medium text-blue-600">
                        <span className="font-bold">{alt1}</span> {Math.abs(sliderValue)}x lebih unggul
                        <span className="text-xs block text-gray-500 mt-1">{getLabel(sliderValue)}</span>
                      </p>
                    ) : (
                      <p className="text-sm font-medium text-green-600">
                        <span className="font-bold">{alt2}</span> {sliderValue}x lebih unggul
                        <span className="text-xs block text-gray-500 mt-1">{getLabel(sliderValue)}</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        <div className="flex gap-3">
          {currentCriterion > 0 && (
            <button
              onClick={() => setCurrentCriterion(currentCriterion - 1)}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Kriteria Sebelumnya
            </button>
          )}
          {currentCriterion < criteria.length - 1 ? (
            <button
              onClick={() => setCurrentCriterion(currentCriterion + 1)}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Kriteria Selanjutnya
            </button>
          ) : (
            <button
              onClick={() => setStep(4)}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Selesai & Hitung
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderCalculation = () => (
    <div className="space-y-6">
      <div className="text-center py-12">
        <Calculator className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Siap Menghitung Hasil</h3>
        <p className="text-gray-600 mb-6">
          Sistem akan menghitung bobot kriteria, prioritas alternatif, dan uji konsistensi
        </p>
        <button
          onClick={calculateResults}
          className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium inline-flex items-center gap-2"
        >
          <Calculator className="w-5 h-5" />
          Hitung Hasil AHP
        </button>
      </div>
      
      <button
        onClick={() => setStep(3)}
        className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
      >
        Kembali ke Perbandingan
      </button>
    </div>
  );

  const renderResults = () => {
    if (!results) return null;

    return (
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <TrendingUp className="w-7 h-7 text-green-600" />
          Hasil Analisis AHP
        </h3>

        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            {results.criteriaCR <= 0.1 ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600" />
            )}
            Uji Konsistensi
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-700">CR Matriks Kriteria:</span>
              <span className={`font-bold ${results.criteriaCR <= 0.1 ? 'text-green-600' : 'text-red-600'}`}>
                {results.criteriaCR.toFixed(4)} {results.criteriaCR <= 0.1 ? '(Konsisten ✓)' : '(Tidak Konsisten ✗)'}
              </span>
            </div>
            {criteria.map((crit, i) => {
              const cr = results.alternativeCRs[`criterion_${i}`];
              return cr !== undefined ? (
                <div key={i} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">CR {crit}:</span>
                  <span className={`font-semibold ${cr <= 0.1 ? 'text-green-600' : 'text-red-600'}`}>
                    {cr.toFixed(4)} {cr <= 0.1 ? '✓' : '✗'}
                  </span>
                </div>
              ) : null;
            })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h4 className="font-semibold text-gray-800 mb-4">Bobot Kriteria</h4>
          <div className="space-y-3">
            {criteria.map((crit, i) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">{crit}</span>
                  <span className="text-sm font-bold text-blue-600">
                    {(results.criteriaWeights[i] * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${results.criteriaWeights[i] * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
          <h4 className="font-semibold text-gray-800 mb-4 text-lg">Ranking Tech Stack Backend</h4>
          <div className="space-y-3">
            {results.rankedAlternatives.map((alt, i) => (
              <div
                key={i}
                className={`p-4 rounded-lg ${
                  i === 0 ? 'bg-green-600 text-white' : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`text-2xl font-bold ${i === 0 ? 'text-white' : 'text-gray-400'}`}>
                      #{i + 1}
                    </span>
                    <span className={`font-semibold ${i === 0 ? 'text-white' : 'text-gray-800'}`}>
                      {alt.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${i === 0 ? 'text-white' : 'text-green-600'}`}>
                      {alt.score.toFixed(3)}
                    </div>
                    <div className={`text-xs ${i === 0 ? 'text-green-100' : 'text-gray-500'}`}>
                      {(alt.score * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
          <h4 className="font-semibold text-gray-800 mb-2">Kesimpulan</h4>
          <p className="text-gray-700 leading-relaxed">
            Berdasarkan analisis AHP yang {results.criteriaCR <= 0.1 ? 'konsisten' : 'perlu direvisi'} 
            (CR = {results.criteriaCR.toFixed(4)}) dengan prioritas kriteria yang menekankan pada{' '}
            {criteria
              .map((c, i) => ({ name: c, weight: results.criteriaWeights[i] }))
              .sort((a, b) => b.weight - a.weight)
              .slice(0, 2)
              .map(c => c.name)
              .join(' dan ')}, 
            {' '}<strong>{results.rankedAlternatives[0].name}</strong> muncul sebagai pilihan tech stack backend 
            terbaik dengan skor <strong>{results.rankedAlternatives[0].score.toFixed(3)}</strong>.
          </p>
        </div>

        <button
          onClick={() => {
            setStep(1);
            setResults(null);
            setCurrentCriterion(0);
          }}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Analisis Baru
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-xl p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Decision Support System - AHP
            </h1>
            <p className="text-gray-600">
              Analytical Hierarchy Process untuk Pemilihan Tech Stack Backend
            </p>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between">
              {['Setup', 'Kriteria', 'Alternatif', 'Hitung', 'Hasil'].map((label, i) => (
                <div key={i} className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      step > i + 1
                        ? 'bg-green-600 text-white'
                        : step === i + 1
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {step > i + 1 ? '✓' : i + 1}
                  </div>
                  {i < 4 && (
                    <div
                      className={`h-1 w-12 mx-2 ${
                        step > i + 1 ? 'bg-green-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {['Setup', 'Kriteria', 'Alternatif', 'Hitung', 'Hasil'].map((label, i) => (
                <span
                  key={i}
                  className={`text-xs font-medium ${
                    step === i + 1 ? 'text-blue-600' : 'text-gray-500'
                  }`}
                  style={{ width: '80px', textAlign: 'center' }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div>
            {step === 1 && renderSetup()}
            {step === 2 && renderCriteriaComparison()}
            {step === 3 && renderAlternativeComparison()}
            {step === 4 && renderCalculation()}
            {step === 5 && renderResults()}
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Metode AHP menggunakan skala Saaty 1-9 dan Random Index untuk uji konsistensi</p>
        </div>
      </div>
    </div>
  );
};

export default AHPSystem;
