const GEMINI_API_KEY = 'AIzaSyBd0cv_c0UP6WWJaL0Amr_mhOZTnxKjg3I';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta';
const MODEL = 'models/gemini-2.0-flash'; // Sử dụng Flash vì nhanh và đủ cho Q&A

export async function askProductAdvisor(question, products = []) {
  try {
    // Tạo prompt với thông tin sản phẩm kèm ID
    const productsInfo = products.slice(0, 50).map((p, idx) => 
      `${idx + 1}. ID:${p.id} | ${p.title} | $${p.price} | ${p.description?.substring(0, 80) || 'No description'} | Category: ${p.category || 'N/A'}`
    ).join('\n');

    const prompt = `You are a helpful shopping assistant for an e-commerce app. 
The user is browsing products and has a question.

Available products in the store:
${productsInfo || 'No products available'}

User's question: ${question}

IMPORTANT: You must format your response EXACTLY as follows:
1. First line: "RECOMMENDED_PRODUCTS: [list product numbers separated by commas, e.g., 1,5,12]"
2. Second line: "EXPLANATION: [your detailed explanation why these products are recommended, keep it concise and friendly under 200 words]"

Example format:
RECOMMENDED_PRODUCTS: 3,7,15
EXPLANATION: Based on your needs, I recommend products #3, #7, and #15 because they match your requirements perfectly. Product #3 offers excellent value, #7 has great features, and #15 fits your budget...

Rules:
- Only recommend products that actually match the question (1-50 from the list above)
- If no products match, return: RECOMMENDED_PRODUCTS: \n EXPLANATION: [explain why no products match]
- Always mention the product numbers in your explanation
- Be specific about why each product is recommended

Response:`;

    const url = `${GEMINI_API_URL}/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: await response.text() };
      }
      
      // Xử lý lỗi 429 (Rate limit)
      if (response.status === 429) {
        const error = new Error('API quota exceeded. Please wait a moment and try again, or check your API key usage.');
        error.code = 429;
        error.retryAfter = 60; // Suggest wait 60 seconds
        throw error;
      }
      
      // Xử lý các lỗi khác
      const errorMsg = errorData?.error?.message || errorData?.message || 'Unknown error';
      const error = new Error(`Gemini API error: ${errorMsg}`);
      error.code = response.status;
      throw error;
    }

    const data = await response.json();
    
    // Extract text from response
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      const text = data.candidates[0].content.parts
        .map(part => part.text)
        .join('');
      
      // Parse response to extract products and explanation
      const lines = text.trim().split('\n');
      let recommendedProducts = [];
      let explanation = '';
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.startsWith('RECOMMENDED_PRODUCTS:')) {
          const productsStr = line.replace('RECOMMENDED_PRODUCTS:', '').trim();
          if (productsStr) {
            recommendedProducts = productsStr.split(',').map(num => parseInt(num.trim())).filter(n => !isNaN(n) && n > 0);
          }
        } else if (line.startsWith('EXPLANATION:')) {
          explanation = line.replace('EXPLANATION:', '').trim();
          // Nếu có explanation trên nhiều dòng
          for (let j = i + 1; j < lines.length; j++) {
            const nextLine = lines[j].trim();
            if (nextLine && !nextLine.includes('RECOMMENDED_PRODUCTS:')) {
              explanation += '\n' + nextLine;
            } else {
              break;
            }
          }
          break;
        }
      }
      
      // Nếu không parse được format chuẩn, fallback về text gốc
      if (recommendedProducts.length === 0 && !explanation) {
        explanation = text.trim();
      }
      
      return {
        products: recommendedProducts, // Mảng số thứ tự (1-based index trong list gửi đi)
        explanation: explanation || text.trim(),
        raw: text.trim()
      };
    }
    
    throw new Error('Unexpected response format from Gemini API');
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}

