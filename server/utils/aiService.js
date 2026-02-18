const axios = require('axios');

const classifyText = async (text) => {
  try {
    const categories = ['Infrastructure', 'Healthcare', 'Education', 'Transport', 'Utilities', 'General'];
    
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/facebook/bart-large-mnli',
      {
        inputs: text,
        parameters: { candidate_labels: categories }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.labels[0];
  } catch (error) {
    console.error('Classification error:', error.message);
    return 'General';
  }
};

const analyzeSentiment = async (text) => {
  try {
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english',
      { inputs: text },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const result = response.data[0];
    const sentiment = result[0].label.toLowerCase();
    
    if (sentiment === 'positive') return 'positive';
    if (sentiment === 'negative') return 'negative';
    return 'neutral';
  } catch (error) {
    console.error('Sentiment analysis error:', error.message);
    return 'neutral';
  }
};

module.exports = { classifyText, analyzeSentiment };
