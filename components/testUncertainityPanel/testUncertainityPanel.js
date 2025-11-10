$(document).ready(function(){
    $('#typeAUncertainityBtn').on('click', function() {
        $('#uncertainityPanel').hide();
		$('#typeAUncertainityPanel').show();
	});
    $('#typeBUncertainityBtn').on('click', function() {
        var getUrl = JSUTIL.getUrl('/lb/services/typeb_uncertainities');
        JSUTIL.callAJAXGet(getUrl, getTypebUncertainitiesCallback);
    });
    $('#newUncertainityCloseBtn').on('click', function() {
        $('#typeAUncertainityPanel').hide();
        $('#uncertainityPanel').show();
    });
    $('#saveTypeAUncertainityOpenModalBtn').on('click', function() {
        $('#certifyModal').modal('show');
    });
    $('#saveTypeAUncertainityBtn').on('click', function() {
        var ucObj = {};
        ucObj['parameterId'] = currentParameterId;
        ucObj['expandedUncertainity'] = $('.uncertainityInputCalc[name="RelativeUncertainity"]').val();
        ucObj['meanValue'] = $('.uncertainityInputCalc[name="Mean"]').val();
        ucObj['standardDeviation'] = $('.uncertainityInputCalc[name="StandardDeviation"]').val();
        ucObj['performedBy'] = $('#certifyModal_performedByInput').val();
        ucObj['performedDate'] = $('#certifyModal_performedDateInput').val();
        ucObj['verificationCode'] = $('#certifyModal_verificationCodeInput').val();
        ucObj['readings'] = [];
        if(ucObj['expandedUncertainity']) {
            for(let i=1; i< 11; i++) {
                if($('.uncertainityInput' + i + '[name="MeasuredValue"]').val()) {
                    var ucrObj = {};
                    ucrObj['observation'] = $('.uncertainityInput' + i + '[name="Name"]').val();
                    ucrObj['measuredValue'] = $('.uncertainityInput' + i + '[name="MeasuredValue"]').val();
                    ucObj['readings'].push(ucrObj);
                }
            }
            var postUrl = JSUTIL.getUrl('/lb/services/create_typea_uncertainity');
            JSUTIL.callAJAXPost(postUrl, JSON.stringify(ucObj), afterSaveUcHandle, null);
        }
    });
    $('#addParameterUncertainityBtn').on('click', function() {
        var ucObj = {};
        ucObj['parameterId'] = currentParameterId;
        ucObj['uncertainityId'] = $('#uncertainitySelectInput').val();
        if(ucObj['uncertainityId']) {
            $.each(currentParameterUcTypeBList, function(i, val) {
                if(val.id === Number(ucObj['uncertainityId'])) {
                    ucObj['expandedUncertainity'] = val.relativeUncertainity;
                    var postUrl = JSUTIL.getUrl('/lb/services/create_typeb_uncertainity');
                    JSUTIL.callAJAXPost(postUrl, JSON.stringify(ucObj), afterSaveUcHandle, null);
                    return;
                }
            });
        }
    });
    $('.uncertainityInput[name="MeasuredValue"]').on('change', function() {
        let sumMeasuredValue = 0.00;
        let numberMeasuredValue = 0;
        let readingsArray = [];
        $('.uncertainityInput[name="MeasuredValue"]').each(function () {
            if($(this).val()) {
                sumMeasuredValue += parseFloat($(this).val());
                numberMeasuredValue += 1;
                readingsArray.push(parseFloat($(this).val()));
            }
        });
        let meanMeasuredValue = (sumMeasuredValue / numberMeasuredValue).toFixed(2);
        let sdMeasuredValue = JSUTIL.standardDeviation(readingsArray);
        let ucMeasuredValue = sdMeasuredValue / Math.sqrt(numberMeasuredValue);
        $('.uncertainityInputCalc[name="Mean"]').val(meanMeasuredValue);
        $('.uncertainityInputCalc[name="StandardDeviation"]').val(sdMeasuredValue);
        $('.uncertainityInputCalc[name="RelativeUncertainity"]').val(ucMeasuredValue);
    });
});
function getTypebUncertainitiesCallback(response) {
    currentParameterUcTypeBList = response;
    $("#uncertainitySelectInput").empty();
    $("#uncertainitySelectInput").append('<option value="">--none--</option>');
    var innerHtml = '';
    $.each(response, function(i, val) {
        if(val.equipment) {
            innerHtml += '<option value="' + val.id + '">' + val.equipment.name + ' - ' + val.relativeUncertainity + '</option>';
        } else if(val.product) {
            innerHtml += '<option value="' + val.id + '">' + val.product.name + ' - ' + val.relativeUncertainity + '</option>';
        }
    });
    $("#uncertainitySelectInput").append(innerHtml);
    $('#typeBUncertainityPanel').modal('show');
}
function afterSaveUcHandle() {
    var getUrl = JSUTIL.getUrl('/lb/services/parameter_uncertainity?id=' + currentParameterId);
    JSUTIL.callAJAXGet(getUrl, getParameterUcCallback);
    $('#uncertainitySelectInput').val('');
    $('#certifyModal').modal('hide');
}
