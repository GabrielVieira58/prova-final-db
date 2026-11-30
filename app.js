//Este arquivo roda no Navegador (Cliente)
// Ele não fala com o NEON: Chama as rotas /api do nosso server.js


const lista = document.getElementById('lista-categorias')
const formulario = document.getElementById('form-categoria')
const campoDescricao = document.getElementById('descricao')
const mensagem = document.getElementById('mensagem')

let categorias = []
let idEmEdicao = null

async function carregarCategorias() {
    lista.innerHTML = '<li  class="lista-vazia"> Carregando....</li>'
    try {
        const resposta = await fetch('/api/categorias')
        categorias = await resposta.json()

        if (!resposta.ok) throw new Error(categorias.error)
        renderizarLista()
    }
    catch (error) {
        mensagem.textContent = `Erro ${error.menssage}`
    }
}
function renderizarLista() {
    lista.innerHTML = ''
    if (categorias.length === 0) {
        lista.innerHTML = '<li class="lista-vazia">Nenhuma categoria cadastrada!</li>'
        return
    }
    for (const categoria of categorias) {
        lista.appendChild(
            categoria.id_categoria === idEmEdicao ? criarItemEdicao(categoria) : criarItemVisualizacao(categoria)
        )
    }
}
function criarItemVisualizacao(categoria) {
    const item = document.createElement('li')
    item.className = 'categoria-item'

    const info = document.createElement('span')
    info.className = 'categoria-info'
    info.innerHTML = `<span class="categoria-id">#${categoria.descricao}</span>` //Outro erro foi ter colocado #${categoria.descricao} 2 vezes

    const btnEditar = document.createElement('button')
    btnEditar.textContent = 'Editar'
    btnEditar.className = 'btn btn-editar'
    btnEditar.addEventListener('click', () => {
        idEmEdicao = categoria.id_categoria
        renderizarLista()
    })

    const btnExcluir = document.createElement('button')
    btnExcluir.textContent = 'Excluir'
    btnExcluir.className = 'btn btn-excluir'
    btnExcluir.addEventListener('click', () => {
        idEmEdicao = categoria.id_categoria
        excluirCategoria(idEmEdicao)
    })

    const acoes = document.createElement('div')
    acoes.className = 'categoria-acoes'

    acoes.append(btnEditar, btnExcluir)
    item.append(info, acoes)
    return item
}
async function excluirCategoria(id_excluirCategoria) {


    try {
        const resposta = await fetch('api/excluirCategorias', {
            method: 'POST',
            headers: { 'Content-type': 'application/json' },
            body: JSON.stringify({ id_categoria: id_excluirCategoria })
        })
        const dados = await resposta.json()

        if (resposta.ok) {
            mostrarMensagem(`Categoria "${dados.descricao}" Excluida!`)
            campoDescricao.value = ''
            carregarCategorias()
        }
        else {
            mostrarMensagem(`Erro: ${dados.erro}`, 'erro')
        }
    }
    catch (erro) {
        mostrarMensagem(`Erro de conexão: ${erro.mensagem}`, erro)
    }
    // Não esquecer de envolver todas as funções assincronas em um try-catch
}
function montarLista(dados) {
    lista.innerHTML = '<li>Carregando ....</li>'
    if (dados.length === 0) {
        lista.innerHTML = '<li>Nenhuma categoria cadastrada ....</li>'
        return
    }
    lista.innerHTML = ''
    for (const categoria of dados) {
        const item = document.createElement('li')
        item.textContent = `${categoria.id_categoria} - ${categoria.descricao}`
        lista.appendChild(item)
    }
}


formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()

    const resposta = await fetch('api/categorias', {
        method: 'POST',
        headers: { 'Content-type': 'application/json' },
        body: JSON.stringify({ descricao: campoDescricao.value })
    })
    const dados = await resposta.json()

    if (resposta.ok) {
        mostrarMensagem(`Categoria "${dados.descricao}" cadastrada!`)
        campoDescricao.value = ''
        carregarCategorias()
    }
    else {
        mostrarMensagem(`Erro: ${dados.erro}`, 'erro')
    }
})

// async function editarCategoria(id, novaDescricao){

//     try {
        
//         const resposta = await fetch('/api/editarCategorias', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ id_categoria: id, descricao: novaDescricao }),
   
//     })
//         const dados = await resposta.json()

//         if (resposta.ok) {
//             idEmEdicao = null
            
//             mostrarMensagem(`Categoria "${dados.descricao}" editada!`)
//             campoDescricao.value = ''
//             carregarCategorias()
//         }
//         else {
//             mostrarMensagem(`Erro: ${dados.erro}`, 'erro')
//         }
//     } catch (error) {
//         mostrarMensagem('Erro de conexão com o servidor', 'erro');

//     }
// }


function criarItemEdicao(categoria) {
    const item = document.createElement('li')
    item.className = 'categoria-item categoria-item-edicao'

    const input = document.createElement('input')

    input.type = 'text'
    input.className = 'input-edicao'
    input.value = categoria.descricao

    const btnSalvar = document.createElement('button')
    btnSalvar.textContent = 'Salvar'
    btnSalvar.className = 'btn btn-salvar'
    btnSalvar.addEventListener('click', () => {
        editarCategoria(categoria.id_categoria, input.value)
    }

)


async function editarCategoria(id, novaDescricao) {
    try {
        const resposta = await fetch('/api/editarCategorias', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_categoria: id, descricao: novaDescricao }),
        });

        // Lê como texto primeiro para não quebrar se o servidor devolver HTML/vazio
        const textoResposta = await resposta.text();
        console.log('Status HTTP:', resposta.status);
        console.log('Resposta bruta do servidor:', textoResposta);

        const dados = textoResposta ? JSON.parse(textoResposta) : {};

        if (resposta.ok) {
            idEmEdicao = null;
            const desc = dados.descricao || (dados[0] && dados[0].descricao) || novaDescricao;
            mostrarMensagem(`Categoria "${desc}" editada!`);
            
            if (typeof campoDescricao !== 'undefined' && campoDescricao) {
                campoDescricao.value = '';
            }
            
            carregarCategorias();
        } else {
            mostrarMensagem(`Erro: ${dados.erro || 'Falha ao editar'}`, 'erro');
        }
    } catch (error) {
        // Mostra o motivo real no console (F12 -> Console)
        console.error('Erro detalhado:', error);
        mostrarMensagem(`Erro: ${error.message}`, 'erro');
    }
}




        
    // const btnSalvar = document.createElement('button');

    // btnSalvar.textContent = 'Salvar';
    // btnSalvar.className = 'btn btn-salvar';
    // btnSalvar.type = 'button';

    // btnSalvar.addEventListener('click', () => {
    //     editarCategoria(idEmEdicao, categorias);
    // });

    // document.body.appendChild(btnSalvar);

    const btnCancelar = document.createElement('button')
    btnCancelar.textContent = 'Cancelar'
    btnCancelar.className = 'btn btn-cancelar'
    btnCancelar.addEventListener('click', () => {
        idEmEdicao = null
        carregarCategorias();
        // conteudo = campoDescricao.value
        // editarCategoria()
    })

    const acoes = document.createElement('div')
    acoes.className = 'categoria-acoes'
    acoes.append(btnSalvar, btnCancelar)
    item.append(input, acoes)
    input.focus()
    return item
}


function mostrarMensagem(texto, tipo = 'sucesso') {
    mensagem.textContent = texto
    mensagem.className = `mensagem mensagem-${tipo}`
}


carregarCategorias()