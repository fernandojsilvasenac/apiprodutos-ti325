const categoriaModel = require('../models/categoriaModel');

const  criar = async(req, res) =>{
    try {
        const { codigo, descricao } = req.body
        if(!codigo || !descricao){
            return res.status(400).json({
                sucesso: false, 
                mensagem: 'A descrição e/ou código são obrigatorios!'
            });
        }
        const novaCategoria = await categoriaModel.create({
            data:{
                codigo: Number(codigo),
                descricao: String(descricao).toUpperCase()
            }
        })
        return res.status(201).json({
            sucesso: true,
            mensagem: 'Categoria cadastrada com sucesso!',
            categoria: novaCategoria
        })
    } catch (error) {
        if( error.code ==='P2002'){
            return res.status(409).json({
                sucesso: false, 
                mensagem: 'Esta categoria já existe!'
            })
        }
        return res.status(500).json({
            sucesso: false,
            erro: error.message
        })
    }
}
const  listar = async(req, res) =>{
    try {
        const categorias = await categoriaModel.findMany({
            include:{
                _count: { select: { produtos: true}} // Mostra quantos produtos ha em cada categoria
            }, 
            orderBy: { descricao: 'asc'}
        })
        return res.json({ 
            sucesso: true, 
            total: categorias.length, 
            categorias 
        })
    } catch (error) {
        return res.status(500).json({ 
            sucesso: false, 
            erro: error.message 
        })
    }
}
const  listarPorId = async(req, res) =>{
    try {
        const { id } = req.params;
        const categoria = await categoriaModel.findUnique({
            where: { id: Number(id)},
            include: { produtos: true} // Traz a lista de produtos da categoria
        })
        if (!categoria){
            return res.status(404).json({ sucesso: false, mensagem: 'Categoria não encontrada!'})
        }
        return res.json({ sucesso: true, categoria });
    } catch (error) {
        return res.status(500).json({sucesso: false, erro: error.mensage});
    }
}
const  atualizar = async(req, res) =>{
    try {
        const { id } = req.params;
        const { descricao } = req.body;

        if (!descricao){
            return res.status(400).json({
                sucesso:false, 
                mensagem: 'A descrição é obrigatoria'
            })
        }
        const categoriaAtualizada = await CategoriaModel.update({
            where: {id: Number(id)},
            data: { descricao: String(descricao).toUpperCase()}
        })
        return res.json({
            sucesso: true,
            mensagem: 'Categoria atualizada com sucesso!',
            categoria: categoriaAtualizada
        });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ 
                sucesso: false,
                mensagem: 'Categoria não encontrada!'
            });
        }
        return res.status(500).json({
            sucesso:false, 
            erro:error.message
        })
    }
}
const  excluir = async(req, res) =>{
    try {
        const { id } = req.params;
        
        await categoriaModel.delete({
            where: {id: Number(id)}
        })
        return res.json({sucesso: true, mensagem: 'Categoria excluída com sucesso!'});
    } catch (error) {
        if (error.code === 'P2025'){
            return res.status(404).json({
                sucesso:false, 
                mensagem:'Categoria não encontrada!'});
        }
        if(error.code === 'P2003'){
            return res.status(400).json({
                sucesso:false,
                mensagem:'Não é possivel excluir uma categoria que possui produtos vinculados!'
        })
        }
        return res.status(500).json({sucesso:false, erro:error.message});
    }
}

module.exports = { criar, listar, listarPorId, atualizar, excluir }