import { test, expect } from '@playwright/test';
import { CHAVE_HISTORICO } from '../cep.js';

const se = { cep: '01001-000', logradouro: 'Praça da Sé', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP' };
const pr = { cep: '85660-000', logradouro: '', bairro: '', localidade: 'Dois Vizinhos', uf: 'PR', estado: 'Paraná' };

test.beforeEach(async ({ page }) => {
  await page.route('https://servicodados.ibge.gov.br/**', rota =>
    rota.fulfill({ json: [{ sigla: 'SP', nome: 'São Paulo' }, { sigla: 'PR', nome: 'Paraná' }] }));
  await page.route('https://viacep.com.br/ws/**', rota => {
    const cep = rota.request().url().split('/')[4];
    return rota.fulfill({ json: { '01001000': se, '85660000': pr }[cep] ?? { erro: true } });
  });
});

async function consultar(page, cep) {
  await page.getByLabel('CEP', { exact: true }).fill(cep);
  await page.getByRole('button', { name: 'Consultar CEP', exact: true }).click();
}

test('valida os números e diferencia CEP inexistente de falha de rede', async ({ page }) => {
  await page.goto('/');
  const campo = page.getByLabel('CEP', { exact: true });
  await consultar(page, '123');
  await expect(campo).toBeFocused();
  await expect(campo).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText(/Digite um CEP com 8 números/)).toBeVisible();
  await consultar(page, '99999999');
  await expect(page.getByText(/CEP não encontrado/)).toBeVisible();
  await page.route('https://viacep.com.br/ws/**', rota => rota.abort());
  await consultar(page, '01001000');
  await expect(page.getByText(/Não foi possível consultar/)).toBeVisible();
  await expect(page.getByText('Nenhuma consulta salva.')).toBeVisible();
});

test('recupera o histórico da primeira versão, reabre, reordena e limpa', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(chave => localStorage.setItem(chave,
    JSON.stringify([{ cep: '85660-000', cidade: 'Dois Vizinhos', uf: 'PR' }])), CHAVE_HISTORICO);
  await page.reload();
  const retomar = page.getByRole('button', { name: /Consultar novamente 85660-000/ });
  await expect(retomar).toBeVisible();
  await consultar(page, '01001000');
  await expect(page.getByText('Praça da Sé', { exact: true })).toBeVisible();
  await expect(page.getByLabel('CEP', { exact: true })).toHaveValue('01001-000');
  await retomar.click();
  await expect(page.getByText('Não informado para este CEP')).toHaveCount(2);
  await expect(page.locator('.history-list button').first()).toHaveAccessibleName(/85660-000/);
  await expect(page.locator('.history-list li')).toHaveCount(2);
  await page.reload();
  await expect(page.locator('.history-list li')).toHaveCount(2);
  await page.getByRole('button', { name: 'Limpar histórico' }).click();
  await page.reload();
  await expect(page.getByText('Nenhuma consulta salva.')).toBeVisible();
});

test('copia o endereço exibido com rua, bairro, cidade, UF e CEP', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await consultar(page, '01001-000');
  await page.getByRole('button', { name: 'Copiar endereço' }).click();
  await expect(page.getByText('Endereço copiado!')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Praça da Sé, Sé, São Paulo - SP, CEP 01001-000');
});

test('em tela pequena preserva a busca e oferece cópia manual com permissões bloqueadas', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Bloqueado', 'SecurityError'); } });
  });
  await page.goto('/');
  await consultar(page, '85660000');
  await expect(page.getByText('Paraná (PR)')).toBeVisible();
  await expect(page.getByText(/apenas nesta aba/)).toBeVisible();
  await page.getByRole('button', { name: 'Copiar endereço' }).click();
  const manual = page.getByRole('textbox', { name: 'Endereço para copiar' });
  await expect(manual).toBeFocused();
  await expect(manual).toHaveValue('Dois Vizinhos - PR, CEP 85660-000');
  expect(await manual.evaluate(campo => campo.selectionEnd - campo.selectionStart)).toBe((await manual.inputValue()).length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('descarta a busca anterior quando o usuário digita outro CEP', async ({ page }) => {
  let liberar;
  const espera = new Promise(resolve => { liberar = resolve; });
  await page.route('https://viacep.com.br/ws/01001000/**', async rota => {
    await espera;
    await rota.fulfill({ json: se });
  });
  await page.goto('/');
  const requisicao = page.waitForRequest('https://viacep.com.br/ws/01001000/**');
  await consultar(page, '01001000');
  await requisicao;
  await expect(page.getByRole('region', { name: 'Endereço', exact: true })).toHaveAttribute('aria-busy', 'true');
  await consultar(page, '85660000');
  liberar();
  await expect(page.getByText('Paraná (PR)')).toBeVisible();
  await expect(page.getByLabel('CEP', { exact: true })).toHaveValue('85660-000');
  await expect(page.getByRole('button', { name: /Consultar novamente/ })).toHaveCount(1);
});
