// One Pay button, and the line that makes it work on each layer, in the language that layer is written in.
export const layers = {
  design: { language: 'CSS', code: '.pay { background: yellow; }' },
  front: { language: 'JSX', code: '<button onClick={pay}>Pay</button>' },
  logic: { language: 'Python', code: 'if order.paid: send_receipt(order)' },
  data: { language: 'SQL', code: 'SELECT * FROM orders WHERE paid;' },
  links: { language: 'HTTP', code: 'POST /payments -> 201 Created' },
  hosting: { language: 'Shell', code: 'npm test && npm run deploy' },
  documents: { language: 'Markdown', code: '# User guide: taking a payment' },
};
