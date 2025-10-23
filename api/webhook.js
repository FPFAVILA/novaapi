export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-pushinpay-token');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const receivedToken = req.headers['x-pushinpay-token'];
    const expectedToken = process.env.PUSHINPAY_WEBHOOK_TOKEN;

    if (expectedToken && receivedToken !== expectedToken) {
      console.warn('Token de webhook inválido recebido');
      return res.status(401).json({ error: 'Token inválido' });
    }

    const webhookData = req.body;

    console.log('=== Webhook Recebido ===');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Headers:', req.headers);
    console.log('Dados:', JSON.stringify(webhookData, null, 2));
    console.log('========================');

    return res.status(200).json({
      success: true,
      message: 'Webhook recebido com sucesso'
    });

  } catch (error) {
    console.error('Erro ao processar webhook:', error);
    return res.status(500).json({
      error: 'Erro ao processar webhook',
      message: error.message
    });
  }
}
