import fetch from 'node-fetch';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { value } = req.body;

    if (!value || value <= 0) {
      return res.status(400).json({ error: 'Valor inválido. Informe um valor maior que 0.' });
    }

    const valueInCents = Math.round(value * 100);

    const token = process.env.PUSHINPAY_TOKEN;
    if (!token) {
      return res.status(500).json({ error: 'Token PushinPay não configurado' });
    }

    const webhookUrl = `${process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://paradisepag.shop'}/api/webhook`;

    const response = await fetch('https://api.pushinpay.com.br/api/pix/cashIn', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        value: valueInCents,
        webhook_url: webhookUrl,
        split_rules: []
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Erro da API PushinPay:', data);
      return res.status(response.status).json({
        error: 'Erro ao gerar PIX',
        details: data
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
}
