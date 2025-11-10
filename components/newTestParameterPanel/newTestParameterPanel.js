$(document).ready(function(){
    $('.showTestOnCancel').on('click', function(){
        $('#editTestPanel').show();
        $('.recordEditBtn').show();
        $('#editTestSaveBtn').hide();
        $('#uncertainityPanel').hide();
        $('#newTestParameterPanel').hide();
        $('#editTestParameterPanel').hide();
        $('.editParameterInput').prop('readonly', true).prop('disabled', true);
        $('.editTestInput').prop('readonly', true).prop('disabled', true);
        $('.editParameterInput[name="Division"]').prop('disabled', true).trigger('change.select2');
        $('.editParameterInput[name="SubDivision"]').prop('disabled', true).trigger('change.select2');
        $('.editParameterInput[name="Unit"]').prop('disabled', true).trigger('change.select2');
        $('.editParameterInput[name="Equipments"]').val('');
        $('.editParameterInput[name="Analysts"]').val('');
        $('.editParameterInput[name="Division"]').val('').trigger('change');
        $('.editParameterInput[name="SubDivision"]').val('').trigger('change');
        $('.editParameterInput[name="Unit"]').val('').trigger('change');
    });
    $('#createParameterBtn').on('click', function() {
        if ($('#parameterName').val()) {
            let isValid = true;
            $('#newParameterForm input[type="number"]').each(function () {
                const $input = $(this);
                const value = parseFloat($input.val());

                // If value is negative or not a number, reset to 0 and prevent save
                if (value < 0) {
                    $input.val(0);
                    isValid = false;
                }
            });
            JSUTIL.startSpinner();
            var postUrl = JSUTIL.getUrl('/lb/services/create_parameter_json?parentId=' + currentTestId);
            $('#newParameterForm').attr('action', postUrl);
            JSUTIL.callAJAXFormPost('newParameterForm', callbackAfterParameterCreateAndUpdate);
        } else {
            JSUTIL.stopSpinner();
        }
    });
    $('#newParameter_addVariable').on('click', function() {
        $('#formulaVariableTable').empty();
        var innerHtml = '';
        $.each(currentParameterList, function(i, val) {
            innerHtml += '<tr>' +
                '<td class="itemNum"><a class="selectFormulaVariableBtn" href="javascript:void(0)">' + val.number + '</a></td>' +
                '<td>' + val.name + '</td>' +
                '</tr>';
        });
        $('#formulaVariableTable').append(innerHtml);
        $('#formulaVariableModal').modal('show');
        var div = $( "<div>" );
        div.promise().done(function() {
            $('.selectFormulaVariableBtn').on('click', function () {
                console.info('done')
                let varName = $(this).text();
                let currentFormula = $('.newParameterInput[name="Formula"]').val();
                currentFormula += '{' + varName + '}';
                $('.newParameterInput[name="Formula"]').val(currentFormula);
            });
        });
    });
    $('#newParameter_calculate').on('click', function() {
        let formulaText = $('.newParameterInput[name="Formula"]').val();
        console.info(formulaText);
        let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
        while(text = regEx.exec(formulaText)) {
            formulaItems.push(text[1]);
        }
        $.each(formulaItems, function (i, val) {1
            formulaText = formulaText.replaceAll('{' + val + '}', 1);
        });
        console.info(formulaText)
        try {
            math.eval(formulaText);
            $('#newParameterFormulaError').hide();
            $('.newParameterInput[name="Formula"]').parent().removeClass('has-error');
            $('#newParameterItemSuccess').show();
        } catch (e) {
            $('#newParameterItemSuccess').hide();
            $('.newParameterInput[name="Formula"]').parent().addClass('has-error');
            $('#newParameterFormulaError').show();
        }
    });
}); 
function callbackAfterParameterCreateAndUpdate(response){
    console.log(response);
    location.reload();
}