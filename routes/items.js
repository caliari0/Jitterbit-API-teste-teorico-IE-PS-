const express = require('express');
const router = express.Router();

// Simulação de banco de dados em memória
let items = [
  { id: 1, name: 'Item 1', description: 'Descrição do item 1', price: 10.99 },
  { id: 2, name: 'Item 2', description: 'Descrição do item 2', price: 20.50 },
  { id: 3, name: 'Item 3', description: 'Descrição do item 3', price: 15.75 }
];

let nextId = 4;

/**
 * @swagger
 * components:
 *   schemas:
 *     Item:
 *       type: object
 *       required:
 *         - name
 *         - description
 *         - price
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único do item
 *         name:
 *           type: string
 *           description: Nome do item
 *         description:
 *           type: string
 *           description: Descrição do item
 *         price:
 *           type: number
 *           format: float
 *           description: Preço do item
 *       example:
 *         id: 1
 *         name: Item 1
 *         description: Descrição do item 1
 *         price: 10.99
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Mensagem de erro
 */

/**
 * @swagger
 * /api/items:
 *   get:
 *     summary: Lista todos os itens
 *     tags: [Items]
 *     responses:
 *       200:
 *         description: Lista de itens retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Item'
 */
router.get('/', (req, res) => {
  res.json(items);
});

/**
 * @swagger
 * /api/items/{id}:
 *   get:
 *     summary: Busca um item por ID
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do item
 *     responses:
 *       200:
 *         description: Item encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Item'
 *       404:
 *         description: Item não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);
  
  if (!item) {
    return res.status(404).json({ error: 'Item não encontrado' });
  }
  
  res.json(item);
});

/**
 * @swagger
 * /api/items:
 *   post:
 *     summary: Cria um novo item
 *     tags: [Items]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *             example:
 *               name: Novo Item
 *               description: Descrição do novo item
 *               price: 25.99
 *     responses:
 *       201:
 *         description: Item criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Item'
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', (req, res) => {
  const { name, description, price } = req.body;
  
  if (!name || !description || price === undefined) {
    return res.status(400).json({ error: 'Campos obrigatórios: name, description, price' });
  }
  
  const newItem = {
    id: nextId++,
    name,
    description,
    price: parseFloat(price)
  };
  
  items.push(newItem);
  res.status(201).json(newItem);
});

/**
 * @swagger
 * /api/items/{id}:
 *   put:
 *     summary: Atualiza um item existente
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do item
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *             example:
 *               name: Item Atualizado
 *               description: Nova descrição
 *               price: 30.50
 *     responses:
 *       200:
 *         description: Item atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Item'
 *       404:
 *         description: Item não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const itemIndex = items.findIndex(i => i.id === id);
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item não encontrado' });
  }
  
  const { name, description, price } = req.body;
  
  if (name) items[itemIndex].name = name;
  if (description) items[itemIndex].description = description;
  if (price !== undefined) items[itemIndex].price = parseFloat(price);
  
  res.json(items[itemIndex]);
});

/**
 * @swagger
 * /api/items/{id}:
 *   delete:
 *     summary: Remove um item
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do item
 *     responses:
 *       200:
 *         description: Item removido com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Item não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const itemIndex = items.findIndex(i => i.id === id);
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item não encontrado' });
  }
  
  items.splice(itemIndex, 1);
  res.json({ message: 'Item removido com sucesso' });
});

module.exports = router;

