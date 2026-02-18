const calculatePriority = (description, sentiment, category) => {
  const urgentKeywords = [
    'emergency', 'urgent', 'critical', 'accident', 'death', 'flood', 
    'fire', 'corruption', 'bribery', 'assault', 'violence', 'danger',
    'immediate', 'crisis', 'severe', 'life-threatening', 'disaster'
  ];

  const descriptionLower = description.toLowerCase();
  const hasUrgentKeyword = urgentKeywords.some(keyword => 
    descriptionLower.includes(keyword)
  );

  if (hasUrgentKeyword || sentiment === 'negative') {
    return 'High';
  }

  if (sentiment === 'neutral') {
    return 'Medium';
  }

  return 'Low';
};

module.exports = { calculatePriority };
