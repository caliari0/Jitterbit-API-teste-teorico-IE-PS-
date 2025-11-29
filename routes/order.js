const express = require('express');
const router = express.Router();
const BigQueryOrderRepository = require('../infrastructure/repositories/BigQueryOrderRepository');
const OrderHttpAdapter = require('../infrastructure/adapters/OrderHttpAdapter');
const CreateOrder = require('../domain/use-cases/CreateOrder');
const GetOrder = require('../domain/use-cases/GetOrder');
const ListOrders = require('../domain/use-cases/ListOrders');
const UpdateOrder = require('../domain/use-cases/UpdateOrder');
const DeleteOrder = require('../domain/use-cases/DeleteOrder');

// Inicializar repositório BigQuery
const orderRepository = new BigQueryOrderRepository();

// Inicializar use-cases (regras de negócio)
const createOrder = new CreateOrder(orderRepository);
const getOrder = new GetOrder(orderRepository);
const listOrders = new ListOrders(orderRepository);
const updateOrder = new UpdateOrder(orderRepository);
const deleteOrder = new DeleteOrder(orderRepository);

// Inicializar HTTP adapter com injeção de dependências dos use-cases
const orderHttpAdapter = new OrderHttpAdapter(
  createOrder,
  getOrder,
  listOrders,
  updateOrder,
  deleteOrder
);

/**
 * @swagger
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       properties:
 *         numeroPedido:
 *           type: string
 *           description: Número do pedido
 *           example: "v10089015vdb-01"
 *         valorTotal:
 *           type: number
 *           description: Valor total do pedido
 *           example: 10000
 *         dataCriacao:
 *           type: string
 *           format: date-time
 *           description: Data de criação do pedido
 *         items:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               idItem:
 *                 type: string
 *               quantidadeItem:
 *                 type: number
 *               valorItem:
 *                 type: number
 */

/**
 * @swagger
 * /api/order:
 *   post:
 *     summary: Criar um novo pedido
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - numeroPedido
 *               - items
 *             properties:
 *               numeroPedido:
 *                 type: string
 *                 example: "v10089015vdb-01"
 *               valorTotal:
 *                 type: number
 *                 description: "Calculado automaticamente como soma de (quantidadeItem * valorItem) de todos os items. Opcional - será ignorado se fornecido."
 *                 example: 10000
 *               dataCriacao:
 *                 type: string
 *                 format: date-time
 *                 description: "Opcional - será a data atual se não fornecido"
 *                 example: "2023-07-19T12:24:11.5299601+00:00"
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - idItem
 *                     - quantidadeItem
 *                     - valorItem
 *                   properties:
 *                     idItem:
 *                       type: string
 *                       example: "2434"
 *                     quantidadeItem:
 *                       type: number
 *                       minimum: 1
 *                       example: 1
 *                     valorItem:
 *                       type: number
 *                       minimum: 0
 *                       example: 1000
 *           example:
 *             numeroPedido: "v10089015vdb-01"
 *             dataCriacao: "2023-07-19T12:24:11.5299601+00:00"
 *             items:
 *               - idItem: "2434"
 *                 quantidadeItem: 1
 *                 valorItem: 1000
 *               - idItem: "5678"
 *                 quantidadeItem: 2
 *                 valorItem: 500
 *     responses:
 *       201:
 *         description: Pedido criado com sucesso
 *       400:
 *         description: Dados inválidos ou pedido já existe
 */
router.post('/', (req, res) => orderHttpAdapter.create(req, res));

/**
 * @swagger
 * /api/order/list:
 *   get:
 *     summary: Listar todos os pedidos
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: Lista de pedidos
 */
router.get('/list', (req, res) => orderHttpAdapter.list(req, res));

/**
 * @swagger
 * /api/order/{orderNumber}:
 *   get:
 *     summary: Obter dados do pedido por número
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pedido encontrado
 *       404:
 *         description: Pedido não encontrado
 */
router.get('/:orderNumber', (req, res) => orderHttpAdapter.getByOrderNumber(req, res));

/**
 * @swagger
 * /api/order/{orderNumber}:
 *   put:
 *     summary: Atualizar um pedido
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               valorTotal:
 *                 type: number
 *                 description: "Opcional. Se items forem fornecidos, valorTotal será calculado automaticamente. Se apenas valorTotal for fornecido, será atualizado diretamente."
 *               dataCriacao:
 *                 type: string
 *                 format: date-time
 *                 description: "Opcional - data de criação do pedido"
 *               items:
 *                 type: array
 *                 description: "Opcional. Se fornecido, valorTotal será recalculado automaticamente como soma de (quantidadeItem * valorItem)"
 *                 items:
 *                   type: object
 *                   required:
 *                     - idItem
 *                     - quantidadeItem
 *                     - valorItem
 *                   properties:
 *                     idItem:
 *                       type: string
 *                     quantidadeItem:
 *                       type: number
 *                       minimum: 1
 *                     valorItem:
 *                       type: number
 *                       minimum: 0
 *           example:
 *             items:
 *               - idItem: "2434"
 *                 quantidadeItem: 2
 *                 valorItem: 1500
 *               - idItem: "5678"
 *                 quantidadeItem: 1
 *                 valorItem: 800
 *     responses:
 *       200:
 *         description: Pedido atualizado (valorTotal calculado automaticamente se items foram fornecidos)
 *       404:
 *         description: Pedido não encontrado
 */
router.put('/:orderNumber', (req, res) => orderHttpAdapter.update(req, res));

/**
 * @swagger
 * /api/order/{orderNumber}:
 *   delete:
 *     summary: Deletar um pedido
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pedido deletado
 *       404:
 *         description: Pedido não encontrado
 */
router.delete('/:orderNumber', (req, res) => orderHttpAdapter.delete(req, res));

module.exports = router;

