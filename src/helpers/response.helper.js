module.exports = (body = { data: null, msg: '', code: 200, act: [] }) => ({
  data: body.data || null,
  msg: body.msg || '',
  code: body.code || 200,
  act: body.act || [],
  time: new Date().toISOString()
});
